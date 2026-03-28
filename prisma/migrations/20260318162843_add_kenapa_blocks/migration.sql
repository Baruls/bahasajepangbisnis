-- CreateTable
CREATE TABLE "ModuleKenapaBlock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "kenapaOrder" INTEGER NOT NULL,
    "pageNumber" INTEGER NOT NULL,
    "flowOrder" INTEGER NOT NULL,
    "revealText" TEXT,
    "revealImageUrl" TEXT,
    "revealImageFileId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleKenapaBlock_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ModuleKenapaBlock_revealImageFileId_fkey" FOREIGN KEY ("revealImageFileId") REFERENCES "UploadedImage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ModuleKenapaBlock_moduleId_pageNumber_flowOrder_idx" ON "ModuleKenapaBlock"("moduleId", "pageNumber", "flowOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ModuleKenapaBlock_moduleId_kenapaOrder_key" ON "ModuleKenapaBlock"("moduleId", "kenapaOrder");
