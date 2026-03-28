-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Module" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "titleJa" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "coverImage" TEXT,
    "coverImageFileId" TEXT,
    "heroColor" TEXT NOT NULL DEFAULT '#3B82F6',
    "questionLabelStyle" TEXT NOT NULL DEFAULT 'letter',
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "authorId" TEXT,
    CONSTRAINT "Module_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Module_coverImageFileId_fkey" FOREIGN KEY ("coverImageFileId") REFERENCES "UploadedImage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Module" ("authorId", "coverImage", "coverImageFileId", "createdAt", "description", "heroColor", "id", "isPublished", "slug", "title", "titleJa", "updatedAt") SELECT "authorId", "coverImage", "coverImageFileId", "createdAt", "description", "heroColor", "id", "isPublished", "slug", "title", "titleJa", "updatedAt" FROM "Module";
DROP TABLE "Module";
ALTER TABLE "new_Module" RENAME TO "Module";
CREATE UNIQUE INDEX "Module_slug_key" ON "Module"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
