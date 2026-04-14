-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN', 'SUPER_USER', 'BOSS');

-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "score" INTEGER NOT NULL DEFAULT 0,
    "last_solve_time" TIMESTAMP(3),

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Challenge" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "environment_url" TEXT NOT NULL,
    "hint" TEXT,

    CONSTRAINT "Challenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Flag" (
    "id" TEXT NOT NULL,
    "challenge_id" TEXT NOT NULL,
    "flag_value" TEXT NOT NULL,

    CONSTRAINT "Flag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "challenge_id" TEXT NOT NULL,
    "flag_id" TEXT NOT NULL,
    "is_correct" BOOLEAN NOT NULL DEFAULT false,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Team_team_id_key" ON "Team"("team_id");

-- CreateIndex
CREATE INDEX "Team_score_idx" ON "Team"("score");

-- CreateIndex
CREATE INDEX "Challenge_points_idx" ON "Challenge"("points");

-- CreateIndex
CREATE INDEX "Flag_challenge_id_idx" ON "Flag"("challenge_id");

-- CreateIndex
CREATE INDEX "Submission_team_id_idx" ON "Submission"("team_id");

-- CreateIndex
CREATE INDEX "Submission_challenge_id_idx" ON "Submission"("challenge_id");

-- CreateIndex
CREATE UNIQUE INDEX "Submission_team_id_challenge_id_flag_id_key" ON "Submission"("team_id", "challenge_id", "flag_id");

-- AddForeignKey
ALTER TABLE "Flag" ADD CONSTRAINT "Flag_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_flag_id_fkey" FOREIGN KEY ("flag_id") REFERENCES "Flag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
