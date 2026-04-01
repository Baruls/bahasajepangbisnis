import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ModuleLessonPlayer } from "@/components/ModuleLessonPlayer";
import Link from "next/link";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ModuleDetailPage({ params }: PageProps) {
  const { id } = await params;

  const userCheck = await requireUser();
  if (userCheck.error) {
    redirect(`/login?next=/materi/${id}`);
  }
  const isAdmin = userCheck.user?.role === "ADMIN";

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

  const parseTopicNumber = (title: string) => {
    const match = title.match(/topik\s*(\d+)/i);
    return match ? Number(match[1]) : null;
  };

  let unlockedTopicCount = 1;
  const setting = await prisma.appSetting.findUnique({ where: { key: "unlockedTopicCount" } });
  const settingValue = Number(setting?.value || "1");
  if (!Number.isNaN(settingValue) && settingValue > 0) {
    unlockedTopicCount = settingValue;
  }

  if (!isAdmin) {
    const progressRows = await prisma.userModuleProgress.findMany({
      where: { userId: userCheck.user.id },
      select: { module: { select: { title: true } } },
    });

    const maxCompletedTopic = progressRows.reduce((max, row) => {
      const topic = parseTopicNumber(row.module.title);
      if (!topic) {
        return max;
      }
      return Math.max(max, topic);
    }, 0);
    unlockedTopicCount = Math.max(unlockedTopicCount, maxCompletedTopic + 1);

    const currentTopic = parseTopicNumber(learningModule.title);
    if (currentTopic !== null && currentTopic > unlockedTopicCount) {
      redirect("/materi");
    }
  }

  const visibleModules = await prisma.module.findMany({
    where: isAdmin ? undefined : { isPublished: true },
    select: { id: true, title: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const allowedModules = isAdmin
    ? visibleModules
    : visibleModules.filter((module) => {
        const topic = parseTopicNumber(module.title);
        return topic === null || topic <= unlockedTopicCount;
      });

  const currentTopicNumber = parseTopicNumber(learningModule.title);
  const topicCandidates = allowedModules
    .map((module) => ({ ...module, topicNumber: parseTopicNumber(module.title) }))
    .filter((module): module is { id: string; title: string; createdAt: Date; topicNumber: number } => module.topicNumber !== null)
    .sort((left, right) => left.topicNumber - right.topicNumber);

  let nextModule: { id: string; title: string } | null = null;

  if (currentTopicNumber !== null) {
    const nextTopic = topicCandidates.find((module) => module.topicNumber > currentTopicNumber);
    if (nextTopic) {
      nextModule = { id: nextTopic.id, title: nextTopic.title };
    }
  }

  if (!nextModule) {
    const currentIndex = allowedModules.findIndex((module) => module.id === learningModule.id);
    if (currentIndex >= 0 && currentIndex < allowedModules.length - 1) {
      const fallbackNext = allowedModules[currentIndex + 1];
      nextModule = { id: fallbackNext.id, title: fallbackNext.title };
    }
  }

  return (
    <main className="min-h-[calc(100vh-60px)] bg-[#F6FAFF]">
      <section className="border-b border-black/10 px-4 py-4" style={{ backgroundColor: `${learningModule.heroColor}14` }}>
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#FF4D6D]">{learningModule.title.toUpperCase()}</p>
          <h1 className="mt-1 text-3xl font-black text-[#173B64] md:text-[2.1rem]">{learningModule.titleJa}</h1>
          <p className="mt-1 max-w-3xl text-sm text-[#173B64]/75">{learningModule.description}</p>
          {isAdmin ? (
            <Link
              href={`/materi/${learningModule.id}/edit`}
              className="mt-3 inline-block rounded bg-[#173B64] px-4 py-2 text-sm font-semibold text-white"
            >
              Ubah Materi
            </Link>
          ) : null}
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8">
        <ModuleLessonPlayer
          moduleId={learningModule.id}
          nextModule={nextModule}
          sections={learningModule.sections}
          titleBlocks={learningModule.titleBlocks}
          textBlocks={learningModule.textBlocks}
          imageBlocks={learningModule.imageBlocks}
          tableBlocks={learningModule.tableBlocks}
          roleplays={learningModule.roleplays}
          audios={learningModule.audios}
          quizzes={learningModule.quizzes}
          exercises={learningModule.exercises}
          kenapaBlocks={learningModule.kenapaBlocks}
        />
      </div>
    </main>
  );
}
