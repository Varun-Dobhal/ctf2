import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../auth.js";
import { prisma } from "../db.js";
import { HttpError } from "../http.js";
import { cacheDel, cacheSetIfNotExists } from "../cache.js";
import { appendLog } from "../activity.js";

export const submitRouter = Router();

const submitSchema = z.object({
  challenge_id: z.string().min(1),
  flag: z.string().min(1).max(256)
});

function normalizeFlag(flag) {
  return flag.trim().toLowerCase();
}

function maxAttempts(flagsCount) {
  return Math.max(0, Number(flagsCount) * 5);
}

function pointsForFlagIndex(totalPoints, flagsCount, flagIndex) {
  const base = Math.floor(totalPoints / flagsCount);
  const rem = totalPoints % flagsCount;
  return flagIndex < rem ? base + 1 : base;
}

submitRouter.post("/", requireAuth, requireRole(["USER"]), async (req, res, next) => {
  try {
    const user = req.user;
    const body = submitSchema.parse(req.body);

    // Submission cooldown: 2 seconds per team+challenge
    const cooldownKey = `cooldown:${user.sub}:${body.challenge_id}`;
    const ok = await cacheSetIfNotExists(cooldownKey, "1", 2);
    if (!ok) throw new HttpError(429, "COOLDOWN", "Submission cooldown active");

    const result = await prisma.$transaction(async (tx) => {
      const challenge = await tx.challenge.findUnique({
        where: { id: body.challenge_id },
        include: { flags: { select: { id: true, flag_value: true }, orderBy: { id: "asc" } } }
      });
      if (!challenge) throw new HttpError(404, "NOT_FOUND", "Challenge not found");

      const flagsCount = challenge.flags.length;
      if (flagsCount === 0) throw new HttpError(400, "INVALID_CHALLENGE", "Challenge has no flags");

      const existingSubs = await tx.submission.findMany({
        where: { team_id: user.sub, challenge_id: challenge.id },
        select: { flag_id: true, is_correct: true, attempts: true }
      });

      const attemptsUsed = existingSubs.reduce((sum, s) => sum + s.attempts, 0);
      const max = maxAttempts(flagsCount);
      const solvedFlagIds = new Set(existingSubs.filter((s) => s.is_correct).map((s) => s.flag_id));
      const isSolved = solvedFlagIds.size === flagsCount;

      if (isSolved) throw new HttpError(409, "ALREADY_SOLVED", "Challenge already solved");
      if (attemptsUsed >= max) throw new HttpError(429, "ATTEMPTS_EXHAUSTED", "No attempts left");

      const submitted = normalizeFlag(body.flag);
      const matchedIndex = challenge.flags.findIndex((f) => normalizeFlag(f.flag_value) === submitted);
      const matchedFlag = matchedIndex >= 0 ? challenge.flags[matchedIndex] : null;

      // Wrong submissions still need to be tracked, but should not allow creating a scoring duplicate.
      // We bucket unmatched flags to the first flag id for attempt accounting.
      const targetFlagId = matchedFlag?.id ?? challenge.flags[0].id;

      const subRow = await tx.submission.upsert({
        where: {
          team_id_challenge_id_flag_id: {
            team_id: user.sub,
            challenge_id: challenge.id,
            flag_id: targetFlagId
          }
        },
        update: {
          attempts: { increment: 1 },
          timestamp: new Date()
        },
        create: {
          team_id: user.sub,
          challenge_id: challenge.id,
          flag_id: targetFlagId,
          attempts: 1,
          is_correct: false,
          timestamp: new Date()
        }
      });

      let awarded = 0;
      let isCorrect = false;

      if (matchedFlag && !solvedFlagIds.has(matchedFlag.id)) {
        isCorrect = true;
        const perFlagPoints = pointsForFlagIndex(challenge.points, flagsCount, matchedIndex);
        awarded = perFlagPoints;

        await tx.submission.update({
          where: { id: subRow.id },
          data: { is_correct: true }
        });

        await tx.team.update({
          where: { id: user.sub },
          data: { score: { increment: perFlagPoints } }
        });

        solvedFlagIds.add(matchedFlag.id);
      }

      const nowSolved = solvedFlagIds.size === flagsCount;
      if (nowSolved) {
        const lastCorrect = await tx.submission.findFirst({
          where: { team_id: user.sub, is_correct: true },
          orderBy: { timestamp: "desc" },
          select: { timestamp: true }
        });
        await tx.team.update({
          where: { id: user.sub },
          data: { last_solve_time: lastCorrect?.timestamp ?? new Date() }
        });
      }

      const latestSubs = await tx.submission.findMany({
        where: { team_id: user.sub, challenge_id: challenge.id },
        select: { flag_id: true, is_correct: true, attempts: true }
      });
      const attemptsNow = latestSubs.reduce((sum, s) => sum + s.attempts, 0);
      const solvedNow = latestSubs.filter((s) => s.is_correct).length;

      const team = await tx.team.findUnique({
        where: { id: user.sub },
        select: { score: true }
      });

      return {
        correct: isCorrect,
        awarded_points: awarded,
        challenge_solved: nowSolved,
        progress: {
          attemptsUsed: attemptsNow,
          attemptsLeft: Math.max(0, max - attemptsNow),
          maxAttempts: max,
          solvedFlags: solvedNow,
          totalFlags: flagsCount
        },
        team: { score: team?.score ?? 0 },
        challenge_title: challenge.title
      };
    });

    // Leaderboard cache must stay fresh (short TTL already, but clear to be safe).
    await cacheDel("leaderboard:top10");

    appendLog(
      user.sub, 
      "submit", 
      req.headers["x-forwarded-for"] || req.ip, 
      `Flag submitted for challenge '${result.challenge_title}' - ${result.correct ? 'Correct' : 'Incorrect'}`
    ).catch(console.error);

    res.json(result);
  } catch (e) {
    next(e);
  }
});

