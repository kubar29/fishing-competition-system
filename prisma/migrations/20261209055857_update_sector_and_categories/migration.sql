/*
  Warnings:

  - You are about to drop the column `endPeg` on the `Sector` table. All the data in the column will be lost.
  - You are about to drop the column `startPeg` on the `Sector` table. All the data in the column will be lost.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CompetitorCategory" ADD VALUE 'OPEN';
ALTER TYPE "CompetitorCategory" ADD VALUE 'MASTER55';
ALTER TYPE "CompetitorCategory" ADD VALUE 'MASTER65';

-- AlterTable
ALTER TABLE "Sector" DROP COLUMN "endPeg",
DROP COLUMN "startPeg",
ALTER COLUMN "capacity" DROP NOT NULL;
