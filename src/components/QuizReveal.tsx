"use client";

import Image from "next/image";
import { useState } from "react";
import { RichText } from "@/components/RichText";

type QuizRevealProps = {
  label?: string;
  question: string;
  questionImageUrl?: string | null;
  questionImageFileId?: string | null;
  answer: string;
};

export function QuizReveal({ label, question, questionImageUrl, questionImageFileId, answer }: QuizRevealProps) {
  const [open, setOpen] = useState(false);
  const questionImageSrc = questionImageFileId ? `/api/images/${questionImageFileId}` : questionImageUrl;

  return (
    <div className="rounded border border-black/10 p-3">
      <p className="text-sm font-semibold text-[#173B64]">
        {label ? `${label} ` : ""}
        <RichText text={question} inline />
      </p>
      {questionImageSrc ? (
        <Image
          src={questionImageSrc}
          alt="Gambar soal"
          width={640}
          height={360}
          className="mt-2 h-auto max-h-72 w-full rounded border border-black/10 object-contain"
        />
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="mt-2 text-xs font-semibold text-[#4C8EE2] underline"
      >
        Kenapa? ※ klik untuk mengetahui jawaban!
      </button>
      {open ? <RichText text={answer} className="mt-2 block text-sm text-slate-700" /> : null}
    </div>
  );
}
