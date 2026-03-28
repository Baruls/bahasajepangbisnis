-- CreateTable
CREATE TABLE "ModuleImageBlock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "pageNumber" INTEGER NOT NULL,
    "flowOrder" INTEGER NOT NULL,
    "imageUrl" TEXT,
    "imageFileId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleImageBlock_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ModuleImageBlock_imageFileId_fkey" FOREIGN KEY ("imageFileId") REFERENCES "UploadedImage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ModuleImageBlock_moduleId_pageNumber_flowOrder_idx" ON "ModuleImageBlock"("moduleId", "pageNumber", "flowOrder");
