import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pkg from "pg";
import bcrypt from "bcryptjs";

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

function envOrDefault(key, fallback) {
  const v = process.env[key];
  return v && v.trim().length > 0 ? v : fallback;
}

async function upsertTeam(team_id, passwordPlain, role) {
  const password = await bcrypt.hash(passwordPlain, 12);

  return prisma.team.upsert({
    where: { team_id },
    update: { password, role },
    create: { team_id, password, role },
  });
}

async function main() {
  // eslint-disable-next-line no-console
  console.log("Seeding database...");

  const adminPass = envOrDefault("SEED_ADMIN_PASSWORD", "AdminCtf*123,,,");
  const bossPass = envOrDefault("SEED_BOSS_PASSWORD", "Boss*123,,,");

  // Teams
  await upsertTeam("team_alpha", "alpha12345", Role.USER);
  await upsertTeam("team_bravo", "bravo12345", Role.USER);
  await upsertTeam("team_charlie", "charlie12345", Role.USER);
  await upsertTeam("team_delta", "delta12345", Role.USER);
  await upsertTeam("team_echo", "echo12345", Role.USER);

  // Super user (CRITICAL REQUIREMENT)
  await upsertTeam("superuser", "super*123", Role.SUPER_USER);

  // Admin & Boss
  await upsertTeam("admin", adminPass, Role.ADMIN);
  await upsertTeam("boss", bossPass, Role.BOSS);

  const existing = await prisma.challenge.findMany({
    include: { flags: true },
  });
  if (existing.length > 0) {
    // eslint-disable-next-line no-console
    console.log("Challenges already exist. Skipping...");
    return;
  }

  await prisma.challenge.create({
    data: {
      title: "Warmup: Hello Flag",
      description: "Submit the correct flag for a quick warmup.",
      points: 100,
      environment_url: "https://example.com/warmup",
      hint: "Format: CTF{...}",
      flags: {
        create: [{ flag_value: "CTF{hello_world}" }],
      },
    },
  });

  await prisma.challenge.create({
    data: {
      title: "Web: Multi-Flag Login",
      description: "Two-step exploitation. Find both flags for full points.",
      points: 300,
      environment_url: "https://example.com/web-multiflag",
      hint: "Look at cookies and headers.",
      flags: {
        create: [
          { flag_value: "CTF{cookie_monster}" },
          { flag_value: "CTF{header_hunter}" },
        ],
      },
    },
  });

  await prisma.challenge.create({
    data: {
      title: "Pwn: Canary Dance",
      description: "Three flags hidden across stages.",
      points: 450,
      environment_url: "https://example.com/pwn-canary",
      hint: "One flag per stage.",
      flags: {
        create: [
          { flag_value: "CTF{stage1_canary}" },
          { flag_value: "CTF{stage2_leak}" },
          { flag_value: "CTF{stage3_shell}" },
        ],
      },
    },
  });

  // eslint-disable-next-line no-console
  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
