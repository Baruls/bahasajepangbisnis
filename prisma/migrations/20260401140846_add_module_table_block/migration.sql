-- CreateTable
CREATE TABLE "ModuleTableBlock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "tableOrder" INTEGER NOT NULL,
    "pageNumber" INTEGER,
    "flowOrder" INTEGER,
    "title" TEXT,
    "columnsText" TEXT NOT NULL,
    "rowsText" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleTableBlock_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ModuleTableBlock_moduleId_pageNumber_flowOrder_idx" ON "ModuleTableBlock"("moduleId", "pageNumber", "flowOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ModuleTableBlock_moduleId_tableOrder_key" ON "ModuleTableBlock"("moduleId", "tableOrder");
