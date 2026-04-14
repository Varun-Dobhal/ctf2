import { Router } from "express";
import { prisma } from "../db.js";
import { cacheGet, cacheSet } from "../cache.js";
import { requireAuth, requireRole } from "../auth.js";

export const leaderboardRouter = Router();

// ONLY SUPER_USER can access leaderboard.
leaderboardRouter.get("/", requireAuth, requireRole(["SUPER_USER"]), async (_req, res, next) => {
  try {
    const key = "leaderboard:top10";
    const cached = await cacheGet(key);
    if (cached) {
      res.setHeader("x-cache", "HIT");
      return res.json(JSON.parse(cached));
    }

    const teams = await prisma.team.findMany({
      where: { role: "USER" },
      take: 10,
      orderBy: [{ score: "desc" }, { last_solve_time: "asc" }, { team_id: "asc" }],
      select: { team_id: true, score: true }
    });

    const payload = {
      rows: teams.map((t, idx) => ({
        position: idx + 1,
        team_name: t.team_id,
        score: t.score
      }))
    };

    await cacheSet(key, JSON.stringify(payload), 10);
    res.setHeader("x-cache", "MISS");
    return res.json(payload);
  } catch (e) {
    next(e);
  }
});

