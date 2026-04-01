"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AudioPlayButton } from "@/components/AudioPlayButton";
import { QuizReveal } from "@/components/QuizReveal";
import { ExerciseChecker } from "@/components/ExerciseChecker";
import { KenapaReveal } from "@/components/KenapaReveal";
import { DialogReveal } from "@/components/DialogReveal";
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
  nextModule?: {
    id: string;
    title: string;
  } | null;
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
    revealImageUrl: string | null;
    revealImageFileId: string | null;
  }>;
  tableBlocks: Array<{
    id: string;
    pageNumber: number | null;
    flowOrder: number | null;
    title: string | null;
    columnsText: string;
    rowsText: string;
  }>;
  roleplays: Array<{
    id: string;
    pageNumber: number | null;
    flowOrder: number | null;
    situationText: string | null;
    roleAInstruction: string;
    roleBInstruction: string;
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

const hasMeaningfulRichText = (value?: string | null): value is string => {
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

export function ModuleLessonPlayer({ moduleId, nextModule, sections, titleBlocks, textBlocks, imageBlocks, tableBlocks, roleplays, audios, quizzes, exercises, kenapaBlocks }: ModuleLessonPlayerProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showFinishPrompt, setShowFinishPrompt] = useState(false);
  const [revealedImageBlocks, setRevealedImageBlocks] = useState<Record<string, boolean>>({});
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
  const isAutoPageHeading = /^halaman\s+\d+$/i.test(currentHeading);
  const showCurrentHeading = Boolean(currentHeading) && currentHeading.toLowerCase() !== "visual materi" && !isAutoPageHeading;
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
  const currentPageTableBlocks = useMemo(
    () => tableBlocks.filter((tableBlock) => tableBlock.pageNumber === pageNumber),
    [tableBlocks, pageNumber],
  );
  const currentPageRoleplays = useMemo(
    () => roleplays.filter((roleplay) => roleplay.pageNumber === pageNumber),
    [roleplays, pageNumber],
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
      | { type: "table"; order: number; item: (typeof currentPageTableBlocks)[number] }
      | { type: "kenapa"; order: number; item: (typeof currentPageKenapaBlocks)[number] }
      | { type: "roleplay"; order: number; item: (typeof currentPageRoleplays)[number] }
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

    currentPageTableBlocks.forEach((tableBlock, index) => {
      blocks.push({ type: "table", order: tableBlock.flowOrder ?? 28 + index, item: tableBlock });
    });

    currentPageKenapaBlocks.forEach((block, index) => {
      blocks.push({ type: "kenapa", order: block.flowOrder ?? 29 + index, item: block });
    });

    currentPageRoleplays.forEach((roleplay, index) => {
      blocks.push({ type: "roleplay", order: roleplay.flowOrder ?? 30 + index, item: roleplay });
    });

    currentPageQuizzes.forEach((quiz, index) => {
      blocks.push({ type: "quiz", order: quiz.flowOrder ?? 30 + index, item: quiz });
    });

    currentPageExercises.forEach((exercise, index) => {
      blocks.push({ type: "exercise", order: exercise.flowOrder ?? 40 + index, item: exercise });
    });

    return blocks.sort((left, right) => left.order - right.order);
  }, [current, currentPageAudios, currentPageExercises, currentPageImageBlocks, currentPageKenapaBlocks, currentPageRoleplays, currentPageQuizzes, currentPageTableBlocks, currentPageTextBlocks, currentPageTitleBlocks]);

  const groupedBlocks = useMemo(() => {
    const groups: Array<
      | { type: "audio"; order: number; item: (typeof currentPageAudios)[number] }
      | { type: "title"; order: number; item: (typeof currentPageTitleBlocks)[number] }
      | { type: "text"; order: number; item: { id: string; content: string } }
      | { type: "image"; order: number; item: (typeof currentPageImageBlocks)[number] }
      | { type: "table-group"; order: number; items: (typeof currentPageTableBlocks) }
      | { type: "kenapa-group"; order: number; items: (typeof currentPageKenapaBlocks) }
      | { type: "roleplay-group"; order: number; items: (typeof currentPageRoleplays) }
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

      if (block.type === "table") {
        if (last?.type === "table-group") {
          last.items = [...last.items, block.item];
          return;
        }
        groups.push({ type: "table-group", order: block.order, items: [block.item] });
        return;
      }

      if (block.type === "roleplay") {
        if (last?.type === "roleplay-group") {
          last.items = [...last.items, block.item];
          return;
        }
        groups.push({ type: "roleplay-group", order: block.order, items: [block.item] });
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
  const finishModule = async () => {
    await fetch("/api/progress/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moduleId }),
    }).catch(() => {
      // keep UX moving even if API call fails
    });
    router.push("/materi");
  };
  const goToNextModule = async () => {
    if (!nextModule?.id) {
      return;
    }

    await fetch("/api/progress/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moduleId }),
    }).catch(() => {
      // continue navigation even if API call fails
    });

    router.push(`/materi/${nextModule.id}`);
  };
  const startFinish = () => {
    if (finalRating > 0) {
      void finishModule();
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
          {showCurrentHeading ? <span>{currentHeading}</span> : <span />}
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
                  <h4 className="text-sm font-black text-[#173B64]">Audio Dialog</h4>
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

                    {/* Optional dialog reveal derived from scriptText using --- separator */}
                    {audio.scriptText?.includes("---") ? (
                      <DialogReveal
                        title="Latihan Audio Dialog"
                        turns={audio.scriptText
                          .split(/\n?---\n?/)
                          .map((part, turnIndex) => ({
                            label: `Dialog ${turnIndex + 1}`,
                            content: part,
                            initiallyHidden: turnIndex > 0,
                          }))}
                        promptText="Klik untuk mengetahui jawaban"
                      />
                    ) : null}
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
                  className="select-text rounded border border-[#A3C4EB]/40 bg-[#F6FAFF] p-3 text-sm text-slate-700"
                />
              );
            }

            if (block.type === "image") {
              const image = block.item;
              const baseImageSrc = image.imageFileId ? `/api/images/${image.imageFileId}` : image.imageUrl;
              const revealImageSrc = image.revealImageFileId ? `/api/images/${image.revealImageFileId}` : image.revealImageUrl;
              if (!baseImageSrc) {
                return null;
              }
              const revealed = Boolean(revealedImageBlocks[image.id]);
              const showRevealButton = Boolean(revealImageSrc);
              return (
                <section key={`image-${image.id}-${index}`} className="rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
                  <div className="flex-1">
                    <Image
                      src={revealed && revealImageSrc ? revealImageSrc : baseImageSrc}
                      alt={`Gambar dialog halaman ${pageNumber}`}
                      width={1200}
                      height={700}
                      className="h-auto max-h-[620px] w-full rounded border border-black/10 object-contain bg-white"
                    />
                  </div>
                  {showRevealButton ? (
                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedImageBlocks((prev) => ({
                            ...prev,
                            [image.id]: !revealed,
                          }))
                        }
                        className="rounded bg-[#173B64] px-3 py-2 text-xs font-semibold text-white"
                      >
                        {revealed ? "Sembunyikan" : "Klik untuk jawaban"}
                      </button>
                    </div>
                  ) : null}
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
                      <div key={item.id} className="rounded border border-black/10 bg-white p-3">
                        {kenapaItems.length > 1 ? (
                          <p className="mb-2 text-xs font-semibold text-[#173B64]">Kenapa {kenapaIndex + 1}</p>
                        ) : null}
                        <KenapaReveal
                          revealText={item.revealText}
                          revealImageUrl={item.revealImageUrl}
                          revealImageFileId={item.revealImageFileId}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (block.type === "roleplay-group") {
              const roleplayItems = block.items.filter(
                (item) =>
                  Boolean(item.situationText?.trim()) ||
                  Boolean(item.roleAInstruction?.trim()) ||
                  Boolean(item.roleBInstruction?.trim()),
              );
              if (roleplayItems.length === 0) {
                return null;
              }
              return (
                <section key={`roleplay-group-${index}`} className="space-y-2 rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
                  <h4 className="text-sm font-black text-[#173B64]">Role Play</h4>
                  <div className="space-y-3">
                    {roleplayItems.map((item, roleplayIndex) => (
                      <article key={item.id} className="rounded border border-black/10 bg-white p-3">
                        <p className="mb-2 text-sm font-black text-[#173B64]">{roleplayIndex + 1}. Role Play</p>
                        {hasMeaningfulRichText(item.situationText) ? (
                          <RichText text={item.situationText} className="mb-2 text-sm font-semibold text-[#173B64]" />
                        ) : null}
                        <div className="space-y-2">
                          <section className="rounded border border-[#E5DA9A] bg-[#FFF7CC] p-3">
                            <p className="mb-1 text-lg font-black text-black">A</p>
                            <RichText text={item.roleAInstruction} className="text-sm text-black" />
                          </section>
                          <section className="rounded border border-[#93D4C8] bg-[#D8F4EE] p-3">
                            <p className="mb-1 text-lg font-black text-black">B</p>
                            <RichText text={item.roleBInstruction} className="text-sm text-black" />
                          </section>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            }

            if (block.type === "table-group") {
              const tableItems = block.items.filter(
                (item) => Boolean(item.columnsText?.trim()) && Boolean(item.rowsText?.trim()),
              );
              if (tableItems.length === 0) {
                return null;
              }

              const splitLineByFormat = (line: string, expectedColumns?: number) => {
                if (line.includes("|")) {
                  return line.split("|").map((cell) => cell.trim()).filter((cell) => cell.length > 0);
                }

                if (line.includes("\t")) {
                  return line.split(/\t+/).map((cell) => cell.trim()).filter((cell) => cell.length > 0);
                }

                const compactParts = line.split(/\s{2,}/).map((cell) => cell.trim()).filter((cell) => cell.length > 0);
                if (compactParts.length > 1) {
                  return compactParts;
                }

                const tokens = line.split(/\s+/).map((cell) => cell.trim()).filter((cell) => cell.length > 0);
                if (!expectedColumns || tokens.length <= expectedColumns) {
                  return tokens;
                }

                const head = tokens.slice(0, Math.max(0, expectedColumns - 1));
                const tail = tokens.slice(Math.max(0, expectedColumns - 1)).join(" ");
                return [...head, tail];
              };

              const parseColumns = (value: string) => splitLineByFormat(value);

              const parseRows = (value: string, expectedColumns: number) =>
                value
                  .split(/\r?\n/)
                  .map((row) => row.trim())
                  .filter((row) => row.length > 0)
                  .map((row) => {
                    const cells = splitLineByFormat(row, expectedColumns);
                    if (expectedColumns > 0 && cells.length > expectedColumns) {
                      const head = cells.slice(0, expectedColumns - 1);
                      const tail = cells.slice(expectedColumns - 1).join(" ");
                      return [...head, tail];
                    }
                    return cells;
                  });

              return (
                <section key={`table-group-${index}`} className="space-y-3 rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
                  {tableItems.map((item) => {
                    const columns = parseColumns(item.columnsText);
                    const rows = parseRows(item.rowsText, columns.length);
                    if (columns.length === 0 || rows.length === 0) {
                      return null;
                    }

                    return (
                      <article key={item.id} className="space-y-2 rounded border border-black/10 bg-white p-3">
                        {hasMeaningfulRichText(item.title) ? (
                          <RichText text={item.title} className="text-2xl font-black text-[#173B64]" />
                        ) : null}
                        <div className="overflow-x-auto">
                          <table className="min-w-full border border-black/30 text-sm">
                            <thead className="bg-slate-50">
                              <tr>
                                {columns.map((column, columnIndex) => (
                                  <th key={`${item.id}-col-${columnIndex}`} className="border border-black/30 px-3 py-2 text-center font-semibold text-black">
                                    {column}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {rows.map((row, rowIndex) => (
                                <tr key={`${item.id}-row-${rowIndex}`}>
                                  {columns.map((_, columnIndex) => (
                                    <td key={`${item.id}-cell-${rowIndex}-${columnIndex}`} className="border border-black/30 px-3 py-2 text-center text-black">
                                      {row[columnIndex] || ""}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </article>
                    );
                  })}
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
              <>
                <button
                  type="button"
                  onClick={startFinish}
                  className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Selesai
                </button>
                {nextModule?.id ? (
                  <button
                    type="button"
                    onClick={() => void goToNextModule()}
                    className="rounded bg-[#1D6FD6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#185DB5]"
                  >
                    Lanjut ke Topik Berikutnya
                  </button>
                ) : null}
              </>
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
                      onClick={() => void finishModule()}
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
