"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AudioPlayButton } from "@/components/AudioPlayButton";
import { QuizReveal } from "@/components/QuizReveal";
import { ExerciseChecker } from "@/components/ExerciseChecker";
import { KenapaReveal } from "@/components/KenapaReveal";
import { ModuleRating } from "@/components/ModuleRating";
import { RichText } from "@/components/RichText";

type Section = {
  id: string;
  questionLabelStyle: string;
  heading: string | null;
  contentText: string | null;
  imageUrl: string | null;
  imageFileId: string | null;
};

type ModuleLessonPlayerProps = {
  moduleId: string;
  sections: Section[];
  titleBlocks: Array<{
    id: string;
    pageNumber: number;
    flowOrder: number;
    content: string;
  }>;
  textBlocks: Array<{
    id: string;
    pageNumber: number;
    blockOrder: number;
    content: string;
  }>;
  imageBlocks: Array<{
    id: string;
    pageNumber: number;
    flowOrder: number;
    imageUrl: string | null;
    imageFileId: string | null;
  }>;
  audios: Array<{
    id: string;
    pageNumber: number | null;
    flowOrder: number | null;
    title: string | null;
    scriptText: string | null;
    audioUrl: string | null;
    audioFileId: string | null;
  }>;
  quizzes: Array<{
    id: string;
    pageNumber: number | null;
    flowOrder: number | null;
    question: string;
    questionImageUrl: string | null;
    questionImageFileId: string | null;
    answer: string;
  }>;
  exercises: Array<{
    id: string;
    pageNumber: number | null;
    flowOrder: number | null;
    prompt: string | null;
    promptImageUrl: string | null;
    promptImageFileId: string | null;
    expectedAnswer: string;
    hint: string | null;
  }>;
  kenapaBlocks: Array<{
    id: string;
    pageNumber: number | null;
    flowOrder: number | null;
    revealText: string | null;
    revealImageUrl: string | null;
    revealImageFileId: string | null;
  }>;
};

const hasMeaningfulRichText = (value?: string | null) => {
  if (!value) {
    return false;
  }

  return value
    .replace(/<br\s*\/?>(\s*<br\s*\/?>)*/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;|&#160;|&#xA0;/gi, " ")
    .replace(/\u00A0/g, " ")
    .trim().length > 0;
};

export function ModuleLessonPlayer({ moduleId, sections, titleBlocks, textBlocks, imageBlocks, audios, quizzes, exercises, kenapaBlocks }: ModuleLessonPlayerProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showFinishPrompt, setShowFinishPrompt] = useState(false);
  const [finalRating, setFinalRating] = useState(() => {
    if (typeof window === "undefined") {
      return 0;
    }
    const saved = Number(localStorage.getItem(`module-rating-${moduleId}`) || "0");
    return Number.isNaN(saved) ? 0 : saved;
  });
  const pageNumber = currentIndex + 1;

  const getQuestionLabel = (index: number) => {
    if (current?.questionLabelStyle === "none") {
      return undefined;
    }

    return current?.questionLabelStyle === "letter" ? `${String.fromCharCode(97 + (index % 26))}.` : `${index + 1}.`;
  };

  const current = sections[currentIndex];
  const currentHeading = current?.heading?.trim() ?? "";
  const showCurrentHeading = Boolean(currentHeading) && currentHeading.toLowerCase() !== "visual materi";
  const currentImageSrc = current?.imageFileId ? `/api/images/${current.imageFileId}` : current?.imageUrl;
  const currentPageAudios = useMemo(
    () => audios.filter((audio) => audio.pageNumber === pageNumber),
    [audios, pageNumber],
  );
  const currentPageQuizzes = useMemo(
    () => quizzes.filter((quiz) => quiz.pageNumber === pageNumber),
    [quizzes, pageNumber],
  );
  const currentPageExercises = useMemo(
    () => exercises.filter((exercise) => exercise.pageNumber === pageNumber),
    [exercises, pageNumber],
  );
  const currentPageTextBlocks = useMemo(
    () => textBlocks.filter((textBlock) => textBlock.pageNumber === pageNumber),
    [textBlocks, pageNumber],
  );
  const currentPageTitleBlocks = useMemo(
    () => titleBlocks.filter((titleBlock) => titleBlock.pageNumber === pageNumber),
    [titleBlocks, pageNumber],
  );
  const currentPageImageBlocks = useMemo(
    () => imageBlocks.filter((imageBlock) => imageBlock.pageNumber === pageNumber),
    [imageBlocks, pageNumber],
  );
  const currentPageKenapaBlocks = useMemo(
    () => kenapaBlocks.filter((block) => block.pageNumber === pageNumber),
    [kenapaBlocks, pageNumber],
  );
  const orderedBlocks = useMemo(() => {
    const blocks: Array<
      | { type: "audio"; order: number; item: (typeof currentPageAudios)[number] }
      | { type: "title"; order: number; item: (typeof currentPageTitleBlocks)[number] }
      | { type: "text"; order: number; item: { id: string; content: string } }
      | { type: "image"; order: number; item: (typeof currentPageImageBlocks)[number] }
      | { type: "kenapa"; order: number; item: (typeof currentPageKenapaBlocks)[number] }
      | { type: "quiz"; order: number; item: (typeof currentPageQuizzes)[number] }
      | { type: "exercise"; order: number; item: (typeof currentPageExercises)[number] }
    > = [];

    currentPageAudios.forEach((audio, index) => {
      blocks.push({ type: "audio", order: audio.flowOrder ?? 10 + index, item: audio });
    });

    currentPageTitleBlocks.forEach((titleBlock, index) => {
      if (!hasMeaningfulRichText(titleBlock.content)) {
        return;
      }
      blocks.push({ type: "title", order: titleBlock.flowOrder ?? 15 + index, item: titleBlock });
    });

    if (hasMeaningfulRichText(current.contentText)) {
      blocks.push({
        type: "text",
        order: 20,
        item: { id: `section-${current.id}`, content: current.contentText },
      });
    }

    currentPageTextBlocks.forEach((textBlock, index) => {
      if (!hasMeaningfulRichText(textBlock.content)) {
        return;
      }
      blocks.push({
        type: "text",
        order: textBlock.blockOrder ?? 25 + index,
        item: { id: textBlock.id, content: textBlock.content },
      });
    });

    currentPageImageBlocks.forEach((imageBlock, index) => {
      blocks.push({ type: "image", order: imageBlock.flowOrder ?? 27 + index, item: imageBlock });
    });

    currentPageKenapaBlocks.forEach((block, index) => {
      blocks.push({ type: "kenapa", order: block.flowOrder ?? 28 + index, item: block });
    });

    currentPageQuizzes.forEach((quiz, index) => {
      blocks.push({ type: "quiz", order: quiz.flowOrder ?? 30 + index, item: quiz });
    });

    currentPageExercises.forEach((exercise, index) => {
      blocks.push({ type: "exercise", order: exercise.flowOrder ?? 40 + index, item: exercise });
    });

    return blocks.sort((left, right) => left.order - right.order);
  }, [current, currentPageAudios, currentPageExercises, currentPageImageBlocks, currentPageKenapaBlocks, currentPageQuizzes, currentPageTextBlocks, currentPageTitleBlocks]);

  const groupedBlocks = useMemo(() => {
    const groups: Array<
      | { type: "audio"; order: number; item: (typeof currentPageAudios)[number] }
      | { type: "title"; order: number; item: (typeof currentPageTitleBlocks)[number] }
      | { type: "text"; order: number; item: { id: string; content: string } }
      | { type: "image"; order: number; item: (typeof currentPageImageBlocks)[number] }
      | { type: "kenapa-group"; order: number; items: (typeof currentPageKenapaBlocks) }
      | { type: "quiz-group"; order: number; items: (typeof currentPageQuizzes) }
      | { type: "exercise-group"; order: number; items: (typeof currentPageExercises) }
    > = [];

    orderedBlocks.forEach((block) => {
      const last = groups[groups.length - 1];

      if (block.type === "quiz") {
        if (last?.type === "quiz-group") {
          last.items = [...last.items, block.item];
          return;
        }
        groups.push({ type: "quiz-group", order: block.order, items: [block.item] });
        return;
      }

      if (block.type === "exercise") {
        if (last?.type === "exercise-group") {
          last.items = [...last.items, block.item];
          return;
        }
        groups.push({ type: "exercise-group", order: block.order, items: [block.item] });
        return;
      }

      if (block.type === "kenapa") {
        if (last?.type === "kenapa-group") {
          last.items = [...last.items, block.item];
          return;
        }
        groups.push({ type: "kenapa-group", order: block.order, items: [block.item] });
        return;
      }

      groups.push(block);
    });

    return groups;
  }, [orderedBlocks]);

  const prev = () => setCurrentIndex((value) => Math.max(0, value - 1));
  const next = () => {
    setShowFinishPrompt(false);
    setCurrentIndex((value) => Math.min(sections.length - 1, value + 1));
  };
  const finishModule = () => router.push("/materi");
  const startFinish = () => {
    if (finalRating > 0) {
      finishModule();
      return;
    }
    setShowFinishPrompt(true);
  };

  if (sections.length === 0) {
    return (
      <section className="rounded-xl border border-black/10 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-600">Belum ada halaman materi pada materi ini.</p>
      </section>
    );
  }

  return (
    <section className="grid gap-4 lg:grid-cols-[220px_1fr]">
      <aside className="rounded-xl border border-black/10 bg-white p-3 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-[#173B64]">Daftar Halaman</h2>
        <div className="space-y-2">
          {sections.map((section, index) => (
            <button
              key={section.id}
              type="button"
              onClick={() => setCurrentIndex(index)}
              className={`w-full rounded px-3 py-2 text-left text-sm ${
                index === currentIndex
                  ? "bg-[#173B64] text-white"
                  : "bg-[#F6FAFF] text-[#173B64] hover:bg-[#A3C4EB]/40"
              }`}
            >
              Halaman {index + 1}
            </button>
          ))}
        </div>
      </aside>

      <article className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-black/10 bg-[#F6FAFF] px-4 py-3 text-sm font-semibold text-[#173B64]">
          <span>Halaman {pageNumber} dari {sections.length}</span>
          {current.heading?.trim() ? <span>{current.heading}</span> : <span />}
        </div>

        {currentImageSrc ? (
          <Image
            src={currentImageSrc}
            alt={current.heading || `Halaman ${currentIndex + 1}`}
            width={1400}
            height={800}
            className="h-auto max-h-[820px] w-full object-contain bg-slate-100"
          />
        ) : null}

        <div className="space-y-3 p-5">
          {showCurrentHeading ? <h3 className="text-xl font-bold text-[#173B64]">{currentHeading}</h3> : null}

          {groupedBlocks.map((block, index) => {
            if (block.type === "audio") {
              const audio = block.item;
              return (
                <section key={`audio-${audio.id}-${index}`} className="space-y-2 rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
                  <h4 className="text-sm font-black text-[#173B64]">Audio Monolog</h4>
                  <article className="space-y-2 rounded border border-black/10 bg-white p-3">
                    {audio.title?.trim() ? (
                      <RichText text={audio.title} className="text-sm font-semibold text-[#173B64]" />
                    ) : (
                      <p className="text-sm font-semibold text-[#173B64]">Audio halaman ini</p>
                    )}
                    <AudioPlayButton
                      audioUrl={audio.audioFileId ? `/api/audios/${audio.audioFileId}` : audio.audioUrl}
                      fallbackText={audio.scriptText}
                    />
                  </article>
                </section>
              );
            }

            if (block.type === "title") {
              return (
                <RichText
                  key={`title-${block.item.id}-${index}`}
                  text={block.item.content}
                  className="block rounded border border-[#A3C4EB]/40 bg-[#F6FAFF] p-3 text-2xl font-black text-[#173B64]"
                />
              );
            }

            if (block.type === "text") {
              return (
                <RichText
                  key={`text-${block.item.id}-${index}`}
                  text={block.item.content}
                  className="select-text whitespace-pre-wrap rounded border border-[#A3C4EB]/40 bg-[#F6FAFF] p-3 text-sm text-slate-700"
                />
              );
            }

            if (block.type === "image") {
              const image = block.item;
              const imageSrc = image.imageFileId ? `/api/images/${image.imageFileId}` : image.imageUrl;
              if (!imageSrc) {
                return null;
              }
              return (
                <section key={`image-${image.id}-${index}`} className="rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
                  <Image
                    src={imageSrc}
                    alt={`Gambar materi halaman ${pageNumber}`}
                    width={1200}
                    height={700}
                    className="h-auto max-h-[620px] w-full rounded border border-black/10 object-contain bg-white"
                  />
                </section>
              );
            }

            if (block.type === "kenapa-group") {
              const kenapaItems = block.items.filter(
                (item) => Boolean(item.revealText?.trim()) || Boolean(item.revealImageFileId) || Boolean(item.revealImageUrl),
              );
              if (kenapaItems.length === 0) {
                return null;
              }
              return (
                <section key={`kenapa-group-${index}`} className="space-y-2 rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
                  <h4 className="text-sm font-black text-[#173B64]">Kenapa? (Klik untuk Jawaban)</h4>
                  <div className="space-y-2">
                    {kenapaItems.map((item, kenapaIndex) => (
                      <KenapaReveal
                        key={item.id}
                        revealText={item.revealText}
                        revealImageUrl={item.revealImageUrl}
                        revealImageFileId={item.revealImageFileId}
                        buttonLabel={kenapaItems.length > 1 ? `Kenapa ${kenapaIndex + 1} ※ klik untuk mengetahui jawaban!` : undefined}
                        className="rounded border border-black/10 bg-white p-3"
                      />
                    ))}
                  </div>
                </section>
              );
            }

            if (block.type === "quiz-group") {
              const quizItems = block.items.filter(
                (quiz) => Boolean(quiz.question?.trim()) || Boolean(quiz.questionImageFileId) || Boolean(quiz.questionImageUrl),
              );
              if (quizItems.length === 0) {
                return null;
              }
              return (
                <section key={`quiz-group-${index}`} className="space-y-2 rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
                  <h4 className="text-sm font-black text-[#173B64]">Soal & Jawaban</h4>
                  <div className="space-y-2">
                    {quizItems.map((quiz, quizIndex) => (
                      <QuizReveal
                        key={quiz.id}
                        label={getQuestionLabel(quizIndex)}
                        question={quiz.question}
                        questionImageUrl={quiz.questionImageUrl}
                        questionImageFileId={quiz.questionImageFileId}
                        answer={quiz.answer}
                      />
                    ))}
                  </div>
                </section>
              );
            }

            if (block.type === "exercise-group") {
              const exerciseItems = block.items.filter(
                (exercise) =>
                  Boolean(exercise.prompt?.trim()) || Boolean(exercise.promptImageFileId) || Boolean(exercise.promptImageUrl),
              );
              if (exerciseItems.length === 0) {
                return null;
              }
              return (
                <section key={`exercise-group-${index}`} className="space-y-2 rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
                  <h4 className="text-sm font-black text-[#173B64]">Latihan Soal</h4>
                  <div className="space-y-2">
                    {exerciseItems.map((exercise, exerciseIndex) => (
                      <ExerciseChecker
                        key={exercise.id}
                        label={getQuestionLabel(exerciseIndex)}
                        prompt={exercise.prompt}
                        promptImageUrl={exercise.promptImageUrl}
                        promptImageFileId={exercise.promptImageFileId}
                        expectedAnswer={exercise.expectedAnswer}
                        hint={exercise.hint}
                      />
                    ))}
                  </div>
                </section>
              );
            }

            return null;
          })}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={prev}
              disabled={currentIndex === 0}
              className="rounded bg-[#173B64] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
            >
              ← Sebelumnya
            </button>
            {pageNumber === sections.length ? (
              <button
                type="button"
                onClick={startFinish}
                className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Selesai
              </button>
            ) : (
              <button
                type="button"
                onClick={next}
                className="rounded bg-[#4C8EE2] px-4 py-2 text-sm font-semibold text-white"
              >
                Lanjut →
              </button>
            )}
          </div>

          {pageNumber === sections.length ? (
            <div className="space-y-3">
              <ModuleRating
                moduleId={moduleId}
                onChange={(value) => {
                  setFinalRating(value);
                  if (value > 0) {
                    setShowFinishPrompt(false);
                  }
                }}
              />
              {finalRating === 0 ? <p className="text-xs text-slate-600">Anda bisa beri rating dulu atau lewati.</p> : null}

              {showFinishPrompt && finalRating === 0 ? (
                <section className="rounded-lg border border-[#A3C4EB] bg-[#F6FAFF] p-3 text-sm text-[#173B64]">
                  <p className="font-semibold">Belum ada rating.</p>
                  <p className="mt-1">Mau beri rating dulu, atau lewati dan tetap selesaikan materi?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setShowFinishPrompt(false)}
                      className="rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white"
                    >
                      Beri rating dulu
                    </button>
                    <button
                      type="button"
                      onClick={finishModule}
                      className="rounded bg-[#4C8EE2] px-3 py-1 text-xs font-semibold text-white"
                    >
                      Lewati & Selesai
                    </button>
                  </div>
                </section>
              ) : null}
            </div>
          ) : null}
        </div>
      </article>
    </section>
  );
}
