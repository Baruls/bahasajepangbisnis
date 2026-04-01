-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ModuleImageBlock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "pageNumber" INTEGER NOT NULL,
    "flowOrder" INTEGER NOT NULL,
    "imageUrl" TEXT,
    "imageFileId" TEXT,
    "revealImageUrl" TEXT,
    "revealImageFileId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleImageBlock_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ModuleImageBlock_imageFileId_fkey" FOREIGN KEY ("imageFileId") REFERENCES "UploadedImage" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ModuleImageBlock_revealImageFileId_fkey" FOREIGN KEY ("revealImageFileId") REFERENCES "UploadedImage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ModuleImageBlock" ("createdAt", "flowOrder", "id", "imageFileId", "imageUrl", "moduleId", "pageNumber", "updatedAt") SELECT "createdAt", "flowOrder", "id", "imageFileId", "imageUrl", "moduleId", "pageNumber", "updatedAt" FROM "ModuleImageBlock";
DROP TABLE "ModuleImageBlock";
ALTER TABLE "new_ModuleImageBlock" RENAME TO "ModuleImageBlock";
CREATE INDEX "ModuleImageBlock_moduleId_pageNumber_flowOrder_idx" ON "ModuleImageBlock"("moduleId", "pageNumber", "flowOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
