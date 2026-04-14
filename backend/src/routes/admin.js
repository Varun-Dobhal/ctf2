import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { requireAuth, requireRole } from "../auth.js";
import { prisma } from "../db.js";
import { HttpError } from "../http.js";
import { cacheDel } from "../cache.js";
import { appendLog, getRecentLogs } from "../activity.js";

export const adminRouter = Router();

adminRouter.use(requireAuth);
adminRouter.use(requireRole(["ADMIN"]));

adminRouter.get("/challenges", async (_req, res, next) => {
  try {
    const challenges = await prisma.challenge.findMany({
      orderBy: [{ points: "asc" }, { title: "asc" }],
      include: { flags: { select: { id: true }, orderBy: { id: "asc" } } },
    });

    res.json({
      challenges: challenges.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        points: c.points,
        environment_url: c.environment_url,
        hint: c.hint,
        flagsCount: c.flags.length,
      })),
    });
  } catch (e) {
    next(e);
  }
});

adminRouter.get("/teams", async (_req, res, next) => {
  try {
    const teams = await prisma.team.findMany({
      where: {
        role: "USER",
      },
      orderBy: [
        { score: "desc" },
        { last_solve_time: "asc" },
        { team_id: "asc" },
      ],
      select: {
        id: true,
        team_id: true,
        role: true,
        score: true,
        last_solve_time: true,
      },
    });

    const submissions = await prisma.submission.findMany({
      where: { is_correct: true },
      select: { team_id: true, challenge_id: true, timestamp: true },
      orderBy: [{ timestamp: "asc" }],
    });

    const challenges = await prisma.challenge.findMany({
      select: { id: true, title: true },
      orderBy: [{ title: "asc" }],
    });
    const challengeTitle = new Map(challenges.map((c) => [c.id, c.title]));

    const solvedByTeam = new Map();
    for (const s of submissions) {
      const list = solvedByTeam.get(s.team_id) ?? [];
      list.push({
        challenge_id: s.challenge_id,
        title: challengeTitle.get(s.challenge_id) ?? s.challenge_id,
        timestamp: s.timestamp.toISOString(),
      });
      solvedByTeam.set(s.team_id, list);
    }

    res.json({
      teams: teams.map((t) => ({
        id: t.id,
        team_id: t.team_id,
        role: t.role,
        score: t.score,
        last_solve_time: t.last_solve_time
          ? t.last_solve_time.toISOString()
          : null,
        solved: solvedByTeam.get(t.id) ?? [],
      })),
    });
  } catch (e) {
    next(e);
  }
});

adminRouter.post("/teams", async (req, res, next) => {
  try {
    const body = z
      .object({
        team_name: z.string().min(1).max(64),
        password: z.string().min(6).max(256),
      })
      .parse(req.body);

    const password = await bcrypt.hash(body.password, 12);
    const created = await prisma.team.create({
      data: { team_id: body.team_name, password, role: "USER" },
      select: {
        id: true,
        team_id: true,
        role: true,
        score: true,
        last_solve_time: true,
      },
    });

    // Leaderboard cache must stay fresh
    await cacheDel("leaderboard:top10");

    appendLog(req.user.sub, "admin", req.headers["x-forwarded-for"] || req.ip, `Admin created team '${body.team_name}'`).catch(console.error);

    res.status(201).json({
      team: {
        ...created,
        last_solve_time: created.last_solve_time
          ? created.last_solve_time.toISOString()
          : null,
      },
    });
  } catch (e) {
    next(e);
  }
});

adminRouter.delete("/teams/:id", async (req, res, next) => {
  try {
    const id = z.string().min(1).parse(req.params.id);
    const team = await prisma.team.findUnique({ where: { id } });
    if (!team) throw new HttpError(404, "NOT_FOUND", "Team not found");

    // Prevent deleting privileged accounts from the admin UI, but allow if needed by direct DB access.
    if (team.role !== "USER") {
      throw new HttpError(
        400,
        "INVALID_OPERATION",
        "Only USER teams can be deleted",
      );
    }

    await prisma.team.delete({ where: { id } });
    await cacheDel("leaderboard:top10");

    appendLog(req.user.sub, "admin", req.headers["x-forwarded-for"] || req.ip, `Admin deleted team '${team.team_id}'`).catch(console.error);

    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

adminRouter.get("/submissions", async (req, res, next) => {
  try {
    const query = z
      .object({
        team_id: z.string().optional(),
        challenge_id: z.string().optional(),
      })
      .parse(req.query);

    const subs = await prisma.submission.findMany({
      where: {
        ...(query.team_id ? { team_id: query.team_id } : {}),
        ...(query.challenge_id ? { challenge_id: query.challenge_id } : {}),
      },
      orderBy: [{ timestamp: "desc" }],
      select: {
        id: true,
        attempts: true,
        is_correct: true,
        timestamp: true,
        team: { select: { id: true, team_id: true } },
        challenge: { select: { id: true, title: true } },
      },
    });

    res.json({
      submissions: subs.map((s) => ({
        id: s.id,
        team: { id: s.team.id, name: s.team.team_id },
        challenge: { id: s.challenge.id, title: s.challenge.title },
        attempts: s.attempts,
        is_correct: s.is_correct,
        timestamp: s.timestamp.toISOString(),
      })),
    });
  } catch (e) {
    next(e);
  }
});

adminRouter.get("/results", async (req, res, next) => {
  try {
    const subs = await prisma.submission.findMany({
      orderBy: [{ timestamp: "desc" }],
      select: {
        id: true,
        attempts: true,
        is_correct: true,
        timestamp: true,
        team: { select: { id: true, team_id: true, score: true } },
        challenge: { select: { id: true, title: true, flags: { select: { id: true } } } },
      },
    });

    res.json({
      results: subs.map((s) => ({
        id: s.id,
        team: { id: s.team.id, name: s.team.team_id, score: s.team.score },
        challenge: { id: s.challenge.id, title: s.challenge.title },
        attempts: s.attempts,
        max_attempts: Math.max(0, s.challenge.flags.length * 5),
        is_correct: s.is_correct,
        timestamp: s.timestamp.toISOString(),
      })),
    });
  } catch (e) {
    next(e);
  }
});

adminRouter.get("/logs", async (req, res, next) => {
  try {
    const logs = await getRecentLogs(200);
    res.json({ logs });
  } catch (e) {
    next(e);
  }
});

adminRouter.put("/submissions/:id/timestamp", async (req, res, next) => {
  try {
    const id = z.string().min(1).parse(req.params.id);
    const body = z
      .object({
        timestamp: z.string().datetime(),
      })
      .parse(req.body);

    const sub = await prisma.submission.findUnique({ where: { id } });
    if (!sub) throw new HttpError(404, "NOT_FOUND", "Submission not found");

    const updated = await prisma.submission.update({
      where: { id },
      data: { timestamp: new Date(body.timestamp) },
    });

    const lastCorrect = await prisma.submission.findFirst({
      where: { team_id: updated.team_id, is_correct: true },
      orderBy: { timestamp: "desc" },
      select: { timestamp: true },
    });
    await prisma.team.update({
      where: { id: updated.team_id },
      data: { last_solve_time: lastCorrect?.timestamp ?? null },
    });

    await cacheDel("leaderboard:top10");

    res.json({
      submission: { ...updated, timestamp: updated.timestamp.toISOString() },
    });
  } catch (e) {
    next(e);
  }
});
