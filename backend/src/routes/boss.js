import { Router } from "express";
import { requireAuth, requireRole } from "../auth.js";
import { prisma } from "../db.js";

export const bossRouter = Router();

bossRouter.use(requireAuth);
bossRouter.use(requireRole(["BOSS"]));

bossRouter.get("/challenges", async (_req, res, next) => {
  try {
    const challenges = await prisma.challenge.findMany({
      orderBy: [{ points: "asc" }, { title: "asc" }],
      include: { flags: { select: { id: true, flag_value: true }, orderBy: { id: "asc" } } }
    });

    res.json({
      challenges: challenges.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        points: c.points,
        environment_url: c.environment_url,
        hint: c.hint,
        flags: c.flags
      }))
    });
  } catch (e) {
    next(e);
  }
});

