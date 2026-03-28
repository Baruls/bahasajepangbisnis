-- CreateTable
CREATE TABLE "ModuleExercise" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "exerciseOrder" INTEGER NOT NULL,
    "pageNumber" INTEGER,
    "prompt" TEXT NOT NULL,
    "expectedAnswer" TEXT NOT NULL,
    "hint" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleExercise_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ModuleExercise_moduleId_exerciseOrder_key" ON "ModuleExercise"("moduleId", "exerciseOrder");
