import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ModuleForm } from "@/components/ModuleForm";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditModulePage({ params }: PageProps) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    redirect("/login");
  }

  const { id } = await params;
  const learningModule = await prisma.module.findUnique({
    where: { id },
    include: {
      sections: { orderBy: { sectionOrder: "asc" } },
      titleBlocks: { orderBy: [{ pageNumber: "asc" }, { flowOrder: "asc" }] },
      textBlocks: { orderBy: [{ pageNumber: "asc" }, { blockOrder: "asc" }] },
      imageBlocks: { orderBy: [{ pageNumber: "asc" }, { flowOrder: "asc" }] },
      tableBlocks: { orderBy: { tableOrder: "asc" } },
      roleplays: { orderBy: { roleplayOrder: "asc" } },
      quizzes: { orderBy: { quizOrder: "asc" } },
      audios: { orderBy: { audioOrder: "asc" } },
      exercises: { orderBy: { exerciseOrder: "asc" } },
      kenapaBlocks: { orderBy: { kenapaOrder: "asc" } },
    },
  });

  if (!learningModule) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-8">
      <h1 className="text-3xl font-black text-[#173B64]">Ubah Materi</h1>
      <ModuleForm
        mode="edit"
        moduleId={learningModule.id}
        initialValue={{
          title: learningModule.title,
          titleJa: learningModule.titleJa,
          description: learningModule.description || "",
          coverImage: learningModule.coverImage || "",
          coverImageFileId: learningModule.coverImageFileId || "",
          heroColor: learningModule.heroColor,
          isPublished: learningModule.isPublished,
          sections: learningModule.sections.map((section) => ({
            questionLabelStyle:
              section.questionLabelStyle === "letter"
                ? "letter"
                : section.questionLabelStyle === "none"
                  ? "none"
                  : "number",
            heading: section.heading || "",
            contentText: section.contentText || "",
            imageUrl: section.imageUrl || "",
            imageFileId: section.imageFileId || "",
            audioText: section.audioText || "",
          })),
          titleBlocks: learningModule.titleBlocks.map((titleBlock) => ({
            pageNumber: String(titleBlock.pageNumber),
            flowOrder: String(titleBlock.flowOrder),
            content: titleBlock.content,
          })),
          textBlocks: learningModule.textBlocks.map((textBlock) => ({
            pageNumber: String(textBlock.pageNumber),
            blockOrder: String(textBlock.blockOrder),
            content: textBlock.content,
          })),
          imageBlocks: learningModule.imageBlocks.map((item) => ({
            pageNumber: String(item.pageNumber),
            flowOrder: String(item.flowOrder),
            imageUrl: item.imageUrl || "",
            imageFileId: item.imageFileId || "",
            revealImageUrl: item.revealImageUrl || "",
            revealImageFileId: item.revealImageFileId || "",
          })),
          tableBlocks: learningModule.tableBlocks.map((tableBlock) => ({
            pageNumber: String(tableBlock.pageNumber ?? 1),
            flowOrder: String(tableBlock.flowOrder ?? tableBlock.tableOrder),
            title: tableBlock.title || "",
            columnsText: tableBlock.columnsText,
            rowsText: tableBlock.rowsText,
            rawPaste: "",
            rawPasteSpreadsheet: "",
          })),
          roleplays: learningModule.roleplays.map((roleplay) => ({
            pageNumber: String(roleplay.pageNumber ?? 1),
            flowOrder: String(roleplay.flowOrder ?? roleplay.roleplayOrder),
            situationText: roleplay.situationText || "",
            roleAInstruction: roleplay.roleAInstruction,
            roleBInstruction: roleplay.roleBInstruction,
          })),
          quizzes: learningModule.quizzes.map((quiz) => ({
            pageNumber: String(quiz.pageNumber ?? 1),
            flowOrder: String(quiz.flowOrder ?? quiz.quizOrder),
            question: quiz.question,
            questionImageUrl: quiz.questionImageUrl || "",
            questionImageFileId: quiz.questionImageFileId || "",
            answer: quiz.answer,
          })),
          audios: learningModule.audios.map((audio) => ({
            pageNumber: String(audio.pageNumber ?? 1),
            flowOrder: String(audio.flowOrder ?? audio.audioOrder),
            title: audio.title || "",
            scriptText: audio.scriptText || "",
            audioUrl: audio.audioUrl || "",
            audioFileId: audio.audioFileId || "",
          })),
          exercises: learningModule.exercises.map((exercise) => ({
            pageNumber: String(exercise.pageNumber ?? 1),
            flowOrder: String(exercise.flowOrder ?? exercise.exerciseOrder),
            prompt: exercise.prompt || "",
            promptImageUrl: exercise.promptImageUrl || "",
            promptImageFileId: exercise.promptImageFileId || "",
            expectedAnswer: exercise.expectedAnswer,
            hint: exercise.hint || "",
          })),
          kenapaBlocks: learningModule.kenapaBlocks.map((block) => ({
            pageNumber: String(block.pageNumber ?? 1),
            flowOrder: String(block.flowOrder ?? block.kenapaOrder),
            revealText: block.revealText || "",
            revealImageUrl: block.revealImageUrl || "",
            revealImageFileId: block.revealImageFileId || "",
          })),
        }}
      />
    </main>
  );
}
