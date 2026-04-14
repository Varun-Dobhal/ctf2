import fs from "fs/promises";
import path from "path";
import geoip from "geoip-lite";
import crypto from "crypto";
import { prisma } from "./db.js"; // 🔥 ADD THIS

const LOG_FILE = path.join(process.cwd(), "activity_logs.jsonl");

export async function appendLog(teamId, eventType, requestIp, details = "") {
  try {
    let location = "Unknown Location";
    if (requestIp) {
      const cleanIp = requestIp.includes("::ffff:")
        ? requestIp.split("::ffff:")[1]
        : requestIp;

      const geo = geoip.lookup(cleanIp);

      if (geo) {
        location = `${geo.city || "Unknown City"}, ${geo.country || "Unknown Country"}`;
      } else if (
        cleanIp === "127.0.0.1" ||
        cleanIp === "::1" ||
        cleanIp.startsWith("192.168.") ||
        cleanIp.startsWith("10.")
      ) {
        location = "Local Network";
      }
    } else {
      requestIp = "Unknown IP";
    }

    const logEntry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      teamId,
      eventType,
      requestIp,
      location,
      details,
    };

    await fs.appendFile(LOG_FILE, JSON.stringify(logEntry) + "\n");
  } catch (error) {
    console.error("Failed to append activity log", error);
  }
}

export async function getRecentLogs(limit = 200) {
  try {
    const data = await fs.readFile(LOG_FILE, "utf-8");

    const lines = data.split("\n").filter((line) => line.trim().length > 0);

    const parsed = lines
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(Boolean);

    // Sort descending
    parsed.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );

    const logs = parsed.slice(0, limit);

    // 🔥 FETCH TEAM NAMES
    const teamIds = [...new Set(logs.map((l) => l.teamId))];

    const teams = await prisma.team.findMany({
      where: {
        team_id: { in: teamIds },
      },
      select: {
        team_id: true,
      },
    });

    // 🔥 CREATE NAME MAP (friendly name)
    const teamMap = new Map();

    teams.forEach((t) => {
      // convert team_alpha → Team Alpha
      const formatted = t.team_id
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

      teamMap.set(t.team_id, formatted);
    });

    // 🔥 ATTACH NAME
    const enrichedLogs = logs.map((log) => ({
      ...log,
      teamName: teamMap.get(log.teamId) || log.teamId,
    }));

    return enrichedLogs;
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    console.error("Failed to read activity logs", error);
    return [];
  }
}
