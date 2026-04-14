import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";
import { signToken } from "../auth.js";
import { HttpError } from "../http.js";
import { cacheSet } from "../cache.js";
import { appendLog } from "../activity.js";
import crypto from "crypto";

export const authRouter = Router();

authRouter.post("/login", async (req, res, next) => {
  try {
    const body = z
      .object({
        team_id: z.string().min(1).max(64),
        password: z.string().min(1).max(256),
      })
      .parse(req.body);

    const team = await prisma.team.findUnique({
      where: { team_id: body.team_id },
    });
    if (!team)
      throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid credentials");

    const ok = await bcrypt.compare(body.password, team.password);
    if (!ok)
      throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid credentials");

    const sessionId = crypto.randomUUID();
    await cacheSet(`session_${team.id}`, sessionId, 6 * 60 * 60);

    const token = signToken({
      sub: team.id,
      team_id: team.team_id,
      role: team.role,
      sessionId,
    });

    appendLog(
      team.team_id,
      "login",
      req.headers["x-forwarded-for"] || req.ip,
      "Team logged in",
    );
    res.json({
      token,
      team: {
        id: team.id,
        team_id: team.team_id,
        role: team.role,
        score: team.score,
      },
      expires_in: 6 * 60 * 60,
    });
  } catch (e) {
    next(e);
  }
});
