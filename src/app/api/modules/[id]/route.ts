import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { moduleSchema } from "@/lib/validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, context: RouteContext) {
  const { id } = await context.params;
  const learningModule = await prisma.module.findUnique({
    where: { id },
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

  if (!learningModule) {
    return NextResponse.json({ message: "Materi tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ module: learningModule });
}

export async function PUT(request: Request, context: RouteContext) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (adminCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Khusus admin" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = moduleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        message: parsed.error.issues[0]?.message || "Data materi tidak valid",
      },
      { status: 400 },
    );
  }

  const learningModule = await prisma.module.findUnique({ where: { id } });
  if (!learningModule) {
    return NextResponse.json({ message: "Materi tidak ditemukan" }, { status: 404 });
  }

  const existingSections = await prisma.moduleSection.findMany({
    where: { moduleId: id },
    select: { imageFileId: true },
  });
  const existingImageBlocks = await prisma.moduleImageBlock.findMany({
    where: { moduleId: id },
    select: { imageFileId: true },
  });
  const existingQuizImages = await prisma.quizQuestion.findMany({
    where: { moduleId: id },
    select: { questionImageFileId: true },
  });
  const existingExerciseImages = await prisma.moduleExercise.findMany({
    where: { moduleId: id },
    select: { promptImageFileId: true },
  });
  const existingKenapaImages = await prisma.moduleKenapaBlock.findMany({
    where: { moduleId: id },
    select: { revealImageFileId: true },
  });

  const data = parsed.data;
  const validTitleBlocks = data.titleBlocks.filter((titleBlock) =>
    titleBlock.content.replace(/<br\s*\/?>(\s*<br\s*\/?>)*/gi, "").replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim().length > 0,
  );
  const oldCoverImageId = learningModule.coverImageFileId;
  const newCoverImageId = data.coverImageFileId || null;
  const oldImageIds = Array.from(
    new Set(existingSections.map((section) => section.imageFileId).filter((value): value is string => Boolean(value))),
  );
  const newImageIds = Array.from(
    new Set(data.sections.map((section) => section.imageFileId).filter((value): value is string => Boolean(value))),
  );
  const oldImageBlockIds = Array.from(
    new Set(existingImageBlocks.map((item) => item.imageFileId).filter((value): value is string => Boolean(value))),
  );
  const newImageBlockIds = Array.from(
    new Set(data.imageBlocks.map((item) => item.imageFileId).filter((value): value is string => Boolean(value))),
  );
  const oldQuizImageIds = Array.from(
    new Set(existingQuizImages.map((quiz) => quiz.questionImageFileId).filter((value): value is string => Boolean(value))),
  );
  const newQuizImageIds = Array.from(
    new Set(data.quizzes.map((quiz) => quiz.questionImageFileId).filter((value): value is string => Boolean(value))),
  );
  const oldExerciseImageIds = Array.from(
    new Set(existingExerciseImages.map((item) => item.promptImageFileId).filter((value): value is string => Boolean(value))),
  );
  const newExerciseImageIds = Array.from(
    new Set(data.exercises.map((item) => item.promptImageFileId).filter((value): value is string => Boolean(value))),
  );
  const oldKenapaImageIds = Array.from(
    new Set(existingKenapaImages.map((item) => item.revealImageFileId).filter((value): value is string => Boolean(value))),
  );
  const newKenapaImageIds = Array.from(
    new Set(data.kenapaBlocks.map((item) => item.revealImageFileId).filter((value): value is string => Boolean(value))),
  );
  const oldAudioIds = Array.from(
    new Set(
      (
        await prisma.moduleAudio.findMany({
          where: { moduleId: id },
          select: { audioFileId: true },
        })
      )
        .map((audio) => audio.audioFileId)
        .filter((value): value is string => Boolean(value)),
    ),
  );
  const newAudioIds = Array.from(
    new Set(data.audios.map((audio) => audio.audioFileId).filter((value): value is string => Boolean(value))),
  );
  const orphanedSectionImageIds = oldImageIds.filter((imageId) => !newImageIds.includes(imageId));
  const orphanedImageBlockIds = oldImageBlockIds.filter((imageId) => !newImageBlockIds.includes(imageId));
  const orphanedQuizImageIds = oldQuizImageIds.filter((imageId) => !newQuizImageIds.includes(imageId));
  const orphanedExerciseImageIds = oldExerciseImageIds.filter((imageId) => !newExerciseImageIds.includes(imageId));
  const orphanedKenapaImageIds = oldKenapaImageIds.filter((imageId) => !newKenapaImageIds.includes(imageId));
  const orphanedCoverImageIds =
    oldCoverImageId && oldCoverImageId !== newCoverImageId ? [oldCoverImageId] : [];
  const orphanedImageIds = Array.from(
    new Set([
      ...orphanedSectionImageIds,
      ...orphanedImageBlockIds,
      ...orphanedQuizImageIds,
      ...orphanedExerciseImageIds,
      ...orphanedKenapaImageIds,
      ...orphanedCoverImageIds,
    ]),
  );
  const orphanedAudioIds = oldAudioIds.filter((audioId) => !newAudioIds.includes(audioId));

  await prisma.$transaction([
    prisma.moduleSection.deleteMany({ where: { moduleId: id } }),
    prisma.moduleTitleBlock.deleteMany({ where: { moduleId: id } }),
    prisma.moduleTextBlock.deleteMany({ where: { moduleId: id } }),
    prisma.moduleImageBlock.deleteMany({ where: { moduleId: id } }),
    prisma.quizQuestion.deleteMany({ where: { moduleId: id } }),
    prisma.moduleAudio.deleteMany({ where: { moduleId: id } }),
    prisma.moduleExercise.deleteMany({ where: { moduleId: id } }),
    prisma.moduleKenapaBlock.deleteMany({ where: { moduleId: id } }),
  ]);

  const updated = await prisma.module.update({
    where: { id },
    data: {
      title: data.title,
      titleJa: data.titleJa,
      description: data.description,
      coverImage: data.coverImage,
      coverImageFileId: data.coverImageFileId || null,
      heroColor: data.heroColor,
      questionLabelStyle: data.questionLabelStyle,
      isPublished: data.isPublished,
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

  if (orphanedImageIds.length > 0) {
    await prisma.uploadedImage.deleteMany({
      where: {
        id: { in: orphanedImageIds },
        sections: { none: {} },
        imageBlocks: { none: {} },
        kenapaBlocks: { none: {} },
        quizQuestions: { none: {} },
        exercises: { none: {} },
        coverModules: { none: {} },
      },
    });
  }

  if (orphanedAudioIds.length > 0) {
    await prisma.uploadedAudio.deleteMany({
      where: {
        id: { in: orphanedAudioIds },
        audios: { none: {} },
      },
    });
  }

  return NextResponse.json({ module: updated });
}

export async function DELETE(_: Request, context: RouteContext) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (adminCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Khusus admin" }, { status: 403 });
  }

  const { id } = await context.params;

  const learningModule = await prisma.module.findUnique({ where: { id } });
  if (!learningModule) {
    return NextResponse.json({ message: "Materi tidak ditemukan" }, { status: 404 });
  }

  const sections = await prisma.moduleSection.findMany({
    where: { moduleId: id },
    select: { imageFileId: true },
  });
  const imageBlocks = await prisma.moduleImageBlock.findMany({
    where: { moduleId: id },
    select: { imageFileId: true },
  });
  const quizzes = await prisma.quizQuestion.findMany({
    where: { moduleId: id },
    select: { questionImageFileId: true },
  });
  const exercises = await prisma.moduleExercise.findMany({
    where: { moduleId: id },
    select: { promptImageFileId: true },
  });
  const kenapaBlocks = await prisma.moduleKenapaBlock.findMany({
    where: { moduleId: id },
    select: { revealImageFileId: true },
  });
  const imageIds = Array.from(
    new Set(sections.map((section) => section.imageFileId).filter((value): value is string => Boolean(value))),
  );
  const imageBlockIds = Array.from(
    new Set(imageBlocks.map((item) => item.imageFileId).filter((value): value is string => Boolean(value))),
  );
  const quizImageIds = Array.from(
    new Set(quizzes.map((item) => item.questionImageFileId).filter((value): value is string => Boolean(value))),
  );
  const exerciseImageIds = Array.from(
    new Set(exercises.map((item) => item.promptImageFileId).filter((value): value is string => Boolean(value))),
  );
  const kenapaImageIds = Array.from(
    new Set(kenapaBlocks.map((item) => item.revealImageFileId).filter((value): value is string => Boolean(value))),
  );
  const audioRows = await prisma.moduleAudio.findMany({
    where: { moduleId: id },
    select: { audioFileId: true },
  });
  const audioIds = Array.from(
    new Set(audioRows.map((audio) => audio.audioFileId).filter((value): value is string => Boolean(value))),
  );
  const coverImageIds = learningModule.coverImageFileId ? [learningModule.coverImageFileId] : [];
  const orphanedImageIds = Array.from(
    new Set([...imageIds, ...imageBlockIds, ...quizImageIds, ...exerciseImageIds, ...kenapaImageIds, ...coverImageIds]),
  );

  await prisma.module.delete({ where: { id } });

  if (orphanedImageIds.length > 0) {
    await prisma.uploadedImage.deleteMany({
      where: {
        id: { in: orphanedImageIds },
        sections: { none: {} },
        imageBlocks: { none: {} },
        kenapaBlocks: { none: {} },
        quizQuestions: { none: {} },
        exercises: { none: {} },
        coverModules: { none: {} },
      },
    });
  }

  if (audioIds.length > 0) {
    await prisma.uploadedAudio.deleteMany({
      where: {
        id: { in: audioIds },
        audios: { none: {} },
      },
    });
  }

  return NextResponse.json({ message: "Materi berhasil dihapus" });
}
