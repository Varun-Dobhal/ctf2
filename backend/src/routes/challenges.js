import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireAuth, requireRole } from "../auth.js";
import { HttpError } from "../http.js";

export const challengesRouter = Router();

function maxAttempts(flagsCount) {
  return Math.max(0, Number(flagsCount) * 5);
}

// ONLY USER (teams) can see the challenge dashboard data.
challengesRouter.get(
  "/",
  requireAuth,
  requireRole(["USER"]),
  async (req, res, next) => {
    try {
      const user = req.user;

      const challenges = await prisma.challenge.findMany({
        orderBy: [{ points: "asc" }, { title: "asc" }],
        include: {
          flags: { select: { id: true }, orderBy: { id: "asc" } },
        },
      });

      const submissions = await prisma.submission.findMany({
        where: { team_id: user.sub },
        select: {
          challenge_id: true,
          flag_id: true,
          is_correct: true,
          attempts: true,
          timestamp: true,
        },
      });

      const byChallenge = new Map();
      for (const s of submissions) {
        const cur = byChallenge.get(s.challenge_id) ?? {
          attemptsUsed: 0,
          solvedFlagIds: new Set(),
          lastAttemptAt: null,
        };
        cur.attemptsUsed += s.attempts;
        if (s.is_correct) cur.solvedFlagIds.add(s.flag_id);
        if (!cur.lastAttemptAt || s.timestamp > cur.lastAttemptAt)
          cur.lastAttemptAt = s.timestamp;
        byChallenge.set(s.challenge_id, cur);
      }

      const result = challenges.map((c) => {
        const prog = byChallenge.get(c.id) ?? {
          attemptsUsed: 0,
          solvedFlagIds: new Set(),
          lastAttemptAt: null,
        };
        const flags = c.flags.map((f) => ({
          id: f.id,
          solved: prog.solvedFlagIds.has(f.id),
        }));
        const isSolved = flags.length > 0 && flags.every((f) => f.solved);
        const max = maxAttempts(c.flags.length);

        return {
          id: c.id,
          title: c.title,
          description: c.description,
          points: c.points,
          environment_url: c.environment_url,
          hint: c.hint,
          flagsCount: c.flags.length,
          flags,
          progress: {
            attemptsUsed: prog.attemptsUsed,
            attemptsLeft: Math.max(0, max - prog.attemptsUsed),
            maxAttempts: max,
            isSolved,
            lastAttemptAt: prog.lastAttemptAt
              ? prog.lastAttemptAt.toISOString()
              : null,
          },
        };
      });

      res.json({ challenges: result });
    } catch (e) {
      next(e);
    }
  },
);

const challengeUpsertSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(5000),
  points: z.number().int().positive().max(100000),
  environment_url: z.string().url().max(2000),
  hint: z.string().max(2000).optional().nullable(),
  flags: z.array(z.string().min(1).max(256)).min(1).max(20),
});

// Admin CRUD (ADMIN only)
challengesRouter.post(
  "/",
  requireAuth,
  requireRole(["ADMIN"]),
  async (req, res, next) => {
    try {
      const body = challengeUpsertSchema.parse(req.body);

      const created = await prisma.challenge.create({
        data: {
          title: body.title,
          description: body.description,
          points: body.points,
          environment_url: body.environment_url,
          hint: body.hint ?? null,
          flags: { create: body.flags.map((v) => ({ flag_value: v })) },
        },
        include: { flags: { select: { id: true }, orderBy: { id: "asc" } } },
      });

      res.status(201).json({
        challenge: {
          id: created.id,
          title: created.title,
          description: created.description,
          points: created.points,
          environment_url: created.environment_url,
          hint: created.hint,
          flagsCount: created.flags.length,
          flags: created.flags,
        },
      });
    } catch (e) {
      next(e);
    }
  },
);

challengesRouter.put(
  "/:id",
  requireAuth,
  requireRole(["ADMIN"]),
  async (req, res, next) => {
    try {
      const id = z.string().min(1).parse(req.params.id);
      const body = challengeUpsertSchema.parse(req.body);

      const existing = await prisma.challenge.findUnique({
        where: { id },
        include: { flags: true },
      });
      if (!existing)
        throw new HttpError(404, "NOT_FOUND", "Challenge not found");

      const updated = await prisma.$transaction(async (tx) => {
        await tx.flag.deleteMany({ where: { challenge_id: id } });
        return tx.challenge.update({
          where: { id },
          data: {
            title: body.title,
            description: body.description,
            points: body.points,
            environment_url: body.environment_url,
            hint: body.hint ?? null,
            flags: { create: body.flags.map((v) => ({ flag_value: v })) },
          },
          include: { flags: { select: { id: true }, orderBy: { id: "asc" } } },
        });
      });

      res.json({
        challenge: {
          id: updated.id,
          title: updated.title,
          description: updated.description,
          points: updated.points,
          environment_url: updated.environment_url,
          hint: updated.hint,
          flagsCount: updated.flags.length,
          flags: updated.flags,
        },
      });
    } catch (e) {
      next(e);
    }
  },
);

challengesRouter.delete(
  "/:id",
  requireAuth,
  requireRole(["ADMIN"]),
  async (req, res, next) => {
    try {
      const id = z.string().min(1).parse(req.params.id);
      await prisma.challenge.delete({ where: { id } });
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  },
);
