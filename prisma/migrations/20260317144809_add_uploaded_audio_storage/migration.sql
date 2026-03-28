-- CreateTable
CREATE TABLE "UploadedAudio" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "data" BLOB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ModuleAudio" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "audioOrder" INTEGER NOT NULL,
    "pageNumber" INTEGER,
    "title" TEXT,
    "scriptText" TEXT,
    "audioUrl" TEXT,
    "audioFileId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleAudio_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ModuleAudio_audioFileId_fkey" FOREIGN KEY ("audioFileId") REFERENCES "UploadedAudio" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ModuleAudio" ("audioOrder", "audioUrl", "createdAt", "id", "moduleId", "pageNumber", "scriptText", "title", "updatedAt") SELECT "audioOrder", "audioUrl", "createdAt", "id", "moduleId", "pageNumber", "scriptText", "title", "updatedAt" FROM "ModuleAudio";
DROP TABLE "ModuleAudio";
ALTER TABLE "new_ModuleAudio" RENAME TO "ModuleAudio";
CREATE UNIQUE INDEX "ModuleAudio_moduleId_audioOrder_key" ON "ModuleAudio"("moduleId", "audioOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
