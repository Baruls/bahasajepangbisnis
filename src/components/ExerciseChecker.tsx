"use client";

import Image from "next/image";
import { useState } from "react";
import { RichText } from "@/components/RichText";

type ExerciseCheckerProps = {
  label?: string;
  prompt: string | null;
  promptImageUrl?: string | null;
  promptImageFileId?: string | null;
  expectedAnswer: string;
  hint?: string | null;
};

export function ExerciseChecker({ label, prompt, promptImageUrl, promptImageFileId, expectedAnswer, hint }: ExerciseCheckerProps) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<"idle" | "correct" | "wrong">("idle");
  const [showAnswer, setShowAnswer] = useState(false);
  const promptImageSrc = promptImageFileId ? `/api/images/${promptImageFileId}` : promptImageUrl;

  const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

  const check = () => {
    const ok = normalize(value) === normalize(expectedAnswer);
    setResult(ok ? "correct" : "wrong");
  };

  return (
    <article className="space-y-2 rounded border border-black/10 p-3">
      {label ? <p className="text-sm font-semibold text-[#173B64]">{label}</p> : null}
      {prompt?.trim() ? <RichText text={prompt} className="select-text text-sm font-semibold text-[#173B64]" /> : null}
      {promptImageSrc ? (
        <Image
          src={promptImageSrc}
          alt="Gambar latihan"
          width={640}
          height={360}
          className="h-auto max-h-72 w-full rounded border border-black/10 object-contain"
        />
      ) : null}
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Ketik jawaban Anda"
        className="input"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={check}
          className="rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white"
        >
          Cek Jawaban
        </button>
        <button
          type="button"
          onClick={() => setShowAnswer((open) => !open)}
          className="rounded bg-[#4C8EE2] px-3 py-1 text-xs font-semibold text-white"
        >
          Kenapa? ※ klik untuk mengetahui jawaban!
        </button>
      </div>

      {result === "correct" ? <p className="text-sm font-semibold text-emerald-600">Benar ✅</p> : null}
      {result === "wrong" ? <p className="text-sm font-semibold text-rose-600">Kurang tepat ❌</p> : null}
      {hint ? (
        <p className="text-xs text-slate-500">
          Hint: <RichText text={hint} inline />
        </p>
      ) : null}
      {showAnswer ? (
        <p className="select-text rounded bg-[#F6FAFF] p-2 text-sm text-slate-700">
          Jawaban: <RichText text={expectedAnswer} inline />
        </p>
      ) : null}
    </article>
  );
}
