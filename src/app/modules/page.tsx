import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { DEFAULT_MODULE_COVER } from "@/lib/module-cover";
import { ModuleDeleteButton } from "@/components/ModuleDeleteButton";
import { getCurrentUser } from "@/lib/auth";

export default async function ModulesPage() {
  const currentUser = await getCurrentUser();
  const isAdmin = currentUser?.role === "ADMIN";
  const topClass = "modules-top-bg";
  const bottomClass = "modules-bottom-bg";

  const modules = await prisma.module.findMany({
    where: isAdmin ? undefined : { isPublished: true },
    orderBy: { createdAt: "asc" },
    include: {
      _count: {
        select: {
          sections: true,
        },
      },
    },
  });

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

  if (currentUser && !isAdmin) {
    const progressRows = await prisma.userModuleProgress.findMany({
      where: { userId: currentUser.id },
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
  }

  const modulesWithAccess = modules.map((module) => {
    const topicNumber = parseTopicNumber(module.title);
    const isLocked = !isAdmin && topicNumber !== null && topicNumber > unlockedTopicCount;
    return { ...module, isLocked };
  });

  const getModuleCoverSrc = (module: (typeof modulesWithAccess)[number]) => {
    if (module.coverImageFileId) {
      return `/api/images/${module.coverImageFileId}`;
    }

    if (module.coverImage?.trim()) {
      return module.coverImage;
    }

    const topicNumber = parseTopicNumber(module.title);
    if (topicNumber && topicNumber >= 1 && topicNumber <= 7) {
      return `/assets/modules/topik${topicNumber}.png`;
    }

    return DEFAULT_MODULE_COVER;
  };

  return (
    <main className="min-h-[calc(100vh-60px)] bg-[#F6FAFF]">
      <section className={`${topClass} border-b border-white/40`}>
        <div className="mx-auto max-w-6xl px-4 pb-7 pt-3">
          <div className="max-w-3xl rounded-xl border border-white/25 bg-[#173B64]/55 px-5 py-3 text-white backdrop-blur-sm">
          <p className="text-[11px] tracking-[0.2em] text-[#FFDE70]">MATERI</p>
          <h1 className="mt-1 text-3xl font-black">モジュール • Materi</h1>
          <p className="mt-1 max-w-2xl text-sm text-white/90">
            Platform pembelajaran bisnis Jepang dengan fokus konten gambar, latihan suara, dan soal interaktif.
          </p>
          {isAdmin ? (
            <>
              <p className="mt-1 text-sm text-[#FFDE70]">
                CRUD materi dengan fokus konten gambar, latihan suara, dan soal dengan jawaban tersembunyi.
              </p>
              <Link
                href="/materi/new"
                className="mt-3 inline-block rounded bg-[#FFDE70] px-4 py-2 text-sm font-bold text-[#173B64]"
              >
                + Tambah Materi
              </Link>
            </>
          ) : null}
          </div>
        </div>
      </section>

      <section className={bottomClass}>
        <div className="mx-auto grid max-w-6xl gap-5 px-4 py-8 sm:grid-cols-2 lg:grid-cols-3">
          {modulesWithAccess.map((module) => (
            <article key={module.id} className="overflow-hidden rounded-xl border border-black/10 bg-white/95 shadow-sm backdrop-blur-[1px]">
            <div className="h-44 bg-slate-200">
              <Image
                src={getModuleCoverSrc(module)}
                alt={module.title}
                width={1200}
                height={700}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-2 p-4">
              <p className="text-xs font-bold tracking-[0.2em] text-[#FF4D6D]">{module.title.toUpperCase()}</p>
              <h2 className="text-3xl font-black leading-none">{module.titleJa}</h2>
              <p className="line-clamp-2 text-sm text-slate-600">{module.description || "-"}</p>
              <p className="text-xs text-slate-500">
                {module._count.sections} bagian
              </p>

              <div className="flex items-center gap-2 pt-2">
                {module.isLocked ? (
                  <span className="rounded bg-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">
                    Terkunci
                  </span>
                ) : (
                  <Link
                    href={`/materi/${module.id}`}
                    className="rounded bg-[#173B64] px-3 py-2 text-xs font-semibold text-white"
                  >
                    Buka
                  </Link>
                )}
                {isAdmin ? (
                  <>
                    <Link
                      href={`/materi/${module.id}/edit`}
                      className="rounded bg-[#4C8EE2] px-3 py-2 text-xs font-semibold text-white"
                    >
                      Ubah
                    </Link>
                    <ModuleDeleteButton moduleId={module.id} />
                  </>
                ) : null}
              </div>
            </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
