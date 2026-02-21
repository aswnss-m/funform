-- AlterTable
ALTER TABLE "field" ADD COLUMN     "questions" TEXT[] DEFAULT ARRAY[]::TEXT[];
