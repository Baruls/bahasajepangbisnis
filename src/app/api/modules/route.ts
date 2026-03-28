import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { moduleSchema } from "@/lib/validation";
import { toSlug } from "@/lib/slug";

export async function GET() {
  const modules = await prisma.module.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      sections: { orderBy: { sectionOrder: "asc" } },
      titleBlocks: { orderBy: [{ pageNumber: "asc" }, { flowOrder: "asc" }] },
      textBlocks: { orderBy: [{ pageNumber: "asc" }, { blockOrder: "asc" }] },
      imageBlocks: { orderBy: [{ pageNumber: "asc" }, { flowOrder: "asc" }] },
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
  const validTitleBlocks = data.titleBlocks.filter((titleBlock) =>
    titleBlock.content.replace(/<br\s*\/?>(\s*<br\s*\/?>)*/gi, "").replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim().length > 0,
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
          heading: section.heading || null,
          contentText: section.contentText || null,
          imageUrl: section.imageUrl || null,
          imageFileId: section.imageFileId || null,
          audioText: section.audioText || null,
        })),
      },
      textBlocks: {
        create: data.textBlocks.map((textBlock) => ({
          pageNumber: textBlock.pageNumber,
          blockOrder: textBlock.blockOrder,
          content: textBlock.content,
        })),
      },
      titleBlocks: {
        create: validTitleBlocks.map((titleBlock, index) => ({
          titleOrder: index + 1,
          pageNumber: titleBlock.pageNumber,
          flowOrder: titleBlock.flowOrder,
          content: titleBlock.content,
        })),
      },
      imageBlocks: {
        create: data.imageBlocks.map((imageBlock) => ({
          pageNumber: imageBlock.pageNumber,
          flowOrder: imageBlock.flowOrder,
          imageUrl: imageBlock.imageUrl || null,
          imageFileId: imageBlock.imageFileId || null,
        })),
      },
      quizzes: {
        create: data.quizzes.map((quiz, index) => ({
          quizOrder: index + 1,
          pageNumber: quiz.pageNumber || null,
          flowOrder: quiz.flowOrder || null,
          question: quiz.question?.trim() || "Lihat gambar soal berikut.",
          questionImageUrl: quiz.questionImageUrl || null,
          questionImageFileId: quiz.questionImageFileId || null,
          answer: quiz.answer,
        })),
      },
      audios: {
        create: data.audios.map((audio, index) => ({
          audioOrder: index + 1,
          pageNumber: audio.pageNumber || null,
          flowOrder: audio.flowOrder || null,
          title: audio.title || null,
          scriptText: audio.scriptText || null,
          audioUrl: audio.audioUrl || null,
          audioFileId: audio.audioFileId || null,
        })),
      },
      exercises: {
        create: data.exercises.map((exercise, index) => ({
          exerciseOrder: index + 1,
          pageNumber: exercise.pageNumber || null,
          flowOrder: exercise.flowOrder || null,
          prompt: exercise.prompt || null,
          promptImageUrl: exercise.promptImageUrl || null,
          promptImageFileId: exercise.promptImageFileId || null,
          expectedAnswer: exercise.expectedAnswer,
          hint: exercise.hint || null,
        })),
      },
      kenapaBlocks: {
        create: data.kenapaBlocks.map((block, index) => ({
          kenapaOrder: index + 1,
          pageNumber: block.pageNumber || null,
          flowOrder: block.flowOrder || null,
          revealText: block.revealText?.trim() || null,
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
      quizzes: { orderBy: { quizOrder: "asc" } },
      audios: { orderBy: { audioOrder: "asc" } },
      exercises: { orderBy: { exerciseOrder: "asc" } },
      kenapaBlocks: { orderBy: { kenapaOrder: "asc" } },
    },
  });

  return NextResponse.json({ module: learningModule }, { status: 201 });
}
