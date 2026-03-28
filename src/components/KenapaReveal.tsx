"use client";

import Image from "next/image";
import { useState } from "react";
import { RichText } from "@/components/RichText";

type KenapaRevealProps = {
  revealText: string | null;
  revealImageUrl: string | null;
  revealImageFileId: string | null;
  buttonLabel?: string;
  className?: string;
};

export function KenapaReveal({ revealText, revealImageUrl, revealImageFileId, buttonLabel, className }: KenapaRevealProps) {
  const [revealed, setRevealed] = useState(false);
  const imageSrc = revealImageFileId ? `/api/images/${revealImageFileId}` : revealImageUrl;

  return (
    <section className={className || "rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3"}>
      <button
        type="button"
        onClick={() => setRevealed((value) => !value)}
        className="w-full rounded bg-[#173B64] px-3 py-2 text-left text-sm font-semibold text-white"
      >
        {buttonLabel || "Kenapa? ※ klik untuk mengetahui jawaban!"}
      </button>

      {revealed ? (
        <div className="mt-3 space-y-3 rounded border border-black/10 bg-white p-3">
          {revealText?.trim() ? <RichText text={revealText} className="whitespace-pre-wrap text-sm text-slate-700" /> : null}
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt="Jawaban Kenapa"
              width={1200}
              height={700}
              className="h-auto max-h-[620px] w-full rounded border border-black/10 object-contain bg-white"
            />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
