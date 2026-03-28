-- CreateTable
CREATE TABLE "ModuleTitleBlock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "titleOrder" INTEGER NOT NULL,
    "pageNumber" INTEGER NOT NULL,
    "flowOrder" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleTitleBlock_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ModuleTitleBlock_moduleId_pageNumber_flowOrder_idx" ON "ModuleTitleBlock"("moduleId", "pageNumber", "flowOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ModuleTitleBlock_moduleId_titleOrder_key" ON "ModuleTitleBlock"("moduleId", "titleOrder");
