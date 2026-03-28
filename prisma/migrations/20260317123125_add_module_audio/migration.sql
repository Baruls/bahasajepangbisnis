-- CreateTable
CREATE TABLE "ModuleAudio" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "audioOrder" INTEGER NOT NULL,
    "title" TEXT,
    "scriptText" TEXT,
    "audioUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModuleAudio_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ModuleAudio_moduleId_audioOrder_key" ON "ModuleAudio"("moduleId", "audioOrder");
