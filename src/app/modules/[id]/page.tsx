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
    <main className="min-h-[calc(100vh-60px)] bg-[#F6FAFF]">
      <section className="border-b border-black/10 px-4 py-10" style={{ backgroundColor: `${learningModule.heroColor}22` }}>
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-semibold tracking-[0.25em] text-[#FF4D6D]">{learningModule.title.toUpperCase()}</p>
          <h1 className="mt-1 text-5xl font-black text-[#173B64]">{learningModule.titleJa}</h1>
          <p className="mt-3 max-w-3xl text-sm text-[#173B64]/85">{learningModule.description}</p>
          {isAdmin ? (
            <Link
              href={`/materi/${learningModule.id}/edit`}
              className="mt-4 inline-block rounded bg-[#173B64] px-4 py-2 text-sm font-semibold text-white"
            >
              Ubah Materi
            </Link>
          ) : null}
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8">
        <ModuleLessonPlayer
          moduleId={learningModule.id}
          sections={learningModule.sections}
          titleBlocks={learningModule.titleBlocks}
          textBlocks={learningModule.textBlocks}
          imageBlocks={learningModule.imageBlocks}
          audios={learningModule.audios}
          quizzes={learningModule.quizzes}
          exercises={learningModule.exercises}
          kenapaBlocks={learningModule.kenapaBlocks}
        />
      </div>
    </main>
  );
}
