-- AlterTable
ALTER TABLE "User" ADD COLUMN     "passportSlug" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_passportSlug_key" ON "User"("passportSlug");
