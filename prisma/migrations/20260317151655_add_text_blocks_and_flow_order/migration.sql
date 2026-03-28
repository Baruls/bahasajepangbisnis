-- AlterTable
ALTER TABLE "ModuleAudio" ADD COLUMN "flowOrder" INTEGER;

-- AlterTable
ALTER TABLE "ModuleExercise" ADD COLUMN "flowOrder" INTEGER;

-- AlterTable
ALTER TABLE "QuizQuestion" ADD COLUMN "flowOrder" INTEGER;

-- CreateTable
CREATE TABLE "ModuleTextBlock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "pageNumber" INTEGER NOT NULL,
    "blockOrder" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleTextBlock_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ModuleTextBlock_moduleId_pageNumber_blockOrder_idx" ON "ModuleTextBlock"("moduleId", "pageNumber", "blockOrder");
