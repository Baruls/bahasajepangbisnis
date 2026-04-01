-- CreateTable
CREATE TABLE "ModuleRoleplay" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "roleplayOrder" INTEGER NOT NULL,
    "pageNumber" INTEGER,
    "flowOrder" INTEGER,
    "situationText" TEXT,
    "roleAInstruction" TEXT NOT NULL,
    "roleBInstruction" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleRoleplay_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ModuleRoleplay_moduleId_pageNumber_flowOrder_idx" ON "ModuleRoleplay"("moduleId", "pageNumber", "flowOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ModuleRoleplay_moduleId_roleplayOrder_key" ON "ModuleRoleplay"("moduleId", "roleplayOrder");
