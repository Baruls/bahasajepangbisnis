import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { moduleSchema } from "@/lib/validation";
import { toSlug } from "@/lib/slug";

const normalizeRichText = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const normalized = value
    .replace(/<div><br\s*\/?><\/div>/gi, "<br />")
    .replace(/<\/?span\b[^>]*>/gi, "")
    .replace(/<div\b[^>]*>/gi, "")
    .replace(/<\/div>/gi, "<br />")
    .replace(/<p\b[^>]*>/gi, "")
    .replace(/<\/p>/gi, "<br />")
    .replace(/<br\s*\/?>/gi, "<br />")
    .replace(/\u00A0/g, " ")
    .replace(/(?:<br \/>){3,}/gi, "<br /><br />")
    .replace(/(?:<br \/>|\s|&nbsp;)+$/gi, "")
    .trim();

  return normalized || null;
};

export async function GET() {
  const modules = await prisma.module.findMany({
    orderBy: { createdAt: "desc" },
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

  return NextResponse.json({ modules });
}

export async function POST(request: Request) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (adminCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Khusus admin" }, { status: 403 });
  }
  const user = adminCheck.user;

  const body = await request.json();
  const parsed = moduleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Data materi tidak valid" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const hasMeaningfulText = (value: string | undefined) => Boolean(value?.trim());
  const validQuizzes = data.quizzes.filter((quiz) =>
    hasMeaningfulText(quiz.question) ||
    hasMeaningfulText(quiz.questionImageUrl) ||
    Boolean(quiz.questionImageFileId) ||
    hasMeaningfulText(quiz.answer),
  );
  const validExercises = data.exercises.filter((exercise) =>
    hasMeaningfulText(exercise.prompt) ||
    hasMeaningfulText(exercise.promptImageUrl) ||
    Boolean(exercise.promptImageFileId) ||
    hasMeaningfulText(exercise.expectedAnswer) ||
    hasMeaningfulText(exercise.hint),
  );
  const validTitleBlocks = data.titleBlocks.filter((titleBlock) =>
    titleBlock.content.replace(/<br\s*\/?>(\s*<br\s*\/?>)*/gi, "").replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim().length > 0,
  );
  const validTableBlocks = data.tableBlocks.filter((tableBlock) =>
    hasMeaningfulText(tableBlock.columnsText) || hasMeaningfulText(tableBlock.rowsText),
  );
  const validRoleplays = data.roleplays.filter((roleplay) =>
    hasMeaningfulText(roleplay.situationText) ||
    hasMeaningfulText(roleplay.roleAInstruction) ||
    hasMeaningfulText(roleplay.roleBInstruction),
  );
  const baseSlug = toSlug(data.title);
  let slug = baseSlug;
  let idx = 1;

  while (await prisma.module.findUnique({ where: { slug } })) {
    idx += 1;
    slug = `${baseSlug}-${idx}`;
  }

  const learningModule = await prisma.module.create({
    data: {
      title: data.title,
      titleJa: data.titleJa,
      slug,
      description: data.description,
      coverImage: data.coverImage,
      coverImageFileId: data.coverImageFileId || null,
      heroColor: data.heroColor,
      questionLabelStyle: data.questionLabelStyle,
      isPublished: data.isPublished,
      authorId: user.id,
      sections: {
        create: data.sections.map((section, index) => ({
          sectionOrder: index + 1,
          questionLabelStyle: section.questionLabelStyle || "number",
          heading: normalizeRichText(section.heading),
          contentText: normalizeRichText(section.contentText),
          imageUrl: section.imageUrl || null,
          imageFileId: section.imageFileId || null,
          audioText: normalizeRichText(section.audioText),
        })),
      },
      textBlocks: {
        create: data.textBlocks.map((textBlock) => ({
          pageNumber: textBlock.pageNumber,
          blockOrder: textBlock.blockOrder,
          content: normalizeRichText(textBlock.content) || "",
        })),
      },
      titleBlocks: {
        create: validTitleBlocks.map((titleBlock, index) => ({
          titleOrder: index + 1,
          pageNumber: titleBlock.pageNumber,
          flowOrder: titleBlock.flowOrder,
          content: normalizeRichText(titleBlock.content) || "",
        })),
      },
      imageBlocks: {
        create: data.imageBlocks.map((imageBlock) => ({
          pageNumber: imageBlock.pageNumber,
          flowOrder: imageBlock.flowOrder,
          imageUrl: imageBlock.imageUrl || null,
          imageFileId: imageBlock.imageFileId || null,
          revealImageUrl: imageBlock.revealImageUrl || null,
          revealImageFileId: imageBlock.revealImageFileId || null,
        })),
      },
      tableBlocks: {
        create: validTableBlocks.map((tableBlock, index) => ({
          tableOrder: index + 1,
          pageNumber: tableBlock.pageNumber || null,
          flowOrder: tableBlock.flowOrder || null,
          title: normalizeRichText(tableBlock.title),
          columnsText: normalizeRichText(tableBlock.columnsText) || "",
          rowsText: normalizeRichText(tableBlock.rowsText) || "",
        })),
      },
      roleplays: {
        create: validRoleplays.map((roleplay, index) => ({
          roleplayOrder: index + 1,
          pageNumber: roleplay.pageNumber || null,
          flowOrder: roleplay.flowOrder || null,
          situationText: normalizeRichText(roleplay.situationText),
          roleAInstruction: normalizeRichText(roleplay.roleAInstruction) || "",
          roleBInstruction: normalizeRichText(roleplay.roleBInstruction) || "",
        })),
      },
      quizzes: {
        create: validQuizzes.map((quiz, index) => ({
          quizOrder: index + 1,
          pageNumber: quiz.pageNumber || null,
          flowOrder: quiz.flowOrder || null,
          question: quiz.question?.trim() || "Lihat gambar soal berikut.",
          questionImageUrl: quiz.questionImageUrl || null,
          questionImageFileId: quiz.questionImageFileId || null,
          answer: quiz.answer!.trim(),
        })),
      },
      audios: {
        create: data.audios.map((audio, index) => ({
          audioOrder: index + 1,
          pageNumber: audio.pageNumber || null,
          flowOrder: audio.flowOrder || null,
          title: normalizeRichText(audio.title),
          scriptText: normalizeRichText(audio.scriptText),
          audioUrl: audio.audioUrl || null,
          audioFileId: audio.audioFileId || null,
        })),
      },
      exercises: {
        create: validExercises.map((exercise, index) => ({
          exerciseOrder: index + 1,
          pageNumber: exercise.pageNumber || null,
          flowOrder: exercise.flowOrder || null,
          prompt: normalizeRichText(exercise.prompt),
          promptImageUrl: exercise.promptImageUrl || null,
          promptImageFileId: exercise.promptImageFileId || null,
          expectedAnswer: exercise.expectedAnswer!.trim(),
          hint: normalizeRichText(exercise.hint),
        })),
      },
      kenapaBlocks: {
        create: data.kenapaBlocks.map((block, index) => ({
          kenapaOrder: index + 1,
          pageNumber: block.pageNumber || 1,
          flowOrder: block.flowOrder || index + 1,
          revealText: normalizeRichText(block.revealText),
          revealImageUrl: block.revealImageUrl || null,
          revealImageFileId: block.revealImageFileId || null,
        })),
      },
    },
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

  return NextResponse.json({ module: learningModule }, { status: 201 });
}
