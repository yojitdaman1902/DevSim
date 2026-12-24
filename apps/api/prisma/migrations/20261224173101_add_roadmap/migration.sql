-- AlterTable
ALTER TABLE "Submission" ADD COLUMN     "failedRuns" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "profile" JSONB;
