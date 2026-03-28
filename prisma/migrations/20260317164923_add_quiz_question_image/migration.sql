-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_QuizQuestion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "quizOrder" INTEGER NOT NULL,
    "pageNumber" INTEGER,
    "flowOrder" INTEGER,
    "question" TEXT NOT NULL,
    "questionImageUrl" TEXT,
    "questionImageFileId" TEXT,
    "answer" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "QuizQuestion_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "QuizQuestion_questionImageFileId_fkey" FOREIGN KEY ("questionImageFileId") REFERENCES "UploadedImage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_QuizQuestion" ("answer", "createdAt", "flowOrder", "id", "moduleId", "pageNumber", "question", "quizOrder", "updatedAt") SELECT "answer", "createdAt", "flowOrder", "id", "moduleId", "pageNumber", "question", "quizOrder", "updatedAt" FROM "QuizQuestion";
DROP TABLE "QuizQuestion";
ALTER TABLE "new_QuizQuestion" RENAME TO "QuizQuestion";
CREATE UNIQUE INDEX "QuizQuestion_moduleId_quizOrder_key" ON "QuizQuestion"("moduleId", "quizOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
