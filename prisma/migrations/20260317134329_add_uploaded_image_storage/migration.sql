-- CreateTable
CREATE TABLE "UploadedImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "data" BLOB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ModuleSection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "sectionOrder" INTEGER NOT NULL,
    "heading" TEXT,
    "contentText" TEXT,
    "imageUrl" TEXT,
    "imageFileId" TEXT,
    "audioText" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleSection_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ModuleSection_imageFileId_fkey" FOREIGN KEY ("imageFileId") REFERENCES "UploadedImage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ModuleSection" ("audioText", "contentText", "createdAt", "heading", "id", "imageUrl", "moduleId", "sectionOrder", "updatedAt") SELECT "audioText", "contentText", "createdAt", "heading", "id", "imageUrl", "moduleId", "sectionOrder", "updatedAt" FROM "ModuleSection";
DROP TABLE "ModuleSection";
ALTER TABLE "new_ModuleSection" RENAME TO "ModuleSection";
CREATE UNIQUE INDEX "ModuleSection_moduleId_sectionOrder_key" ON "ModuleSection"("moduleId", "sectionOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
