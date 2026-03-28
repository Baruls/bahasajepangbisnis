-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ModuleExercise" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "exerciseOrder" INTEGER NOT NULL,
    "pageNumber" INTEGER,
    "flowOrder" INTEGER,
    "prompt" TEXT,
    "promptImageUrl" TEXT,
    "promptImageFileId" TEXT,
    "expectedAnswer" TEXT NOT NULL,
    "hint" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleExercise_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ModuleExercise_promptImageFileId_fkey" FOREIGN KEY ("promptImageFileId") REFERENCES "UploadedImage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ModuleExercise" ("createdAt", "exerciseOrder", "expectedAnswer", "flowOrder", "hint", "id", "moduleId", "pageNumber", "prompt", "updatedAt") SELECT "createdAt", "exerciseOrder", "expectedAnswer", "flowOrder", "hint", "id", "moduleId", "pageNumber", "prompt", "updatedAt" FROM "ModuleExercise";
DROP TABLE "ModuleExercise";
ALTER TABLE "new_ModuleExercise" RENAME TO "ModuleExercise";
CREATE UNIQUE INDEX "ModuleExercise_moduleId_exerciseOrder_key" ON "ModuleExercise"("moduleId", "exerciseOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
