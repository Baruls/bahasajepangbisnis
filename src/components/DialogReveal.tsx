"use client";

import { useState } from "react";
import { RichText } from "@/components/RichText";

export type DialogTurn = {
  label: string; // e.g., "Dialog 1" or speaker name
  content: string; // rich text / HTML
  initiallyHidden?: boolean;
};

type DialogRevealProps = {
  title?: string;
  turns: DialogTurn[];
  promptText?: string;
};

/**
 * Simple dialog reveal block used for latihan: each turn can start hidden and is revealed on click.
 */
export function DialogReveal({ title = "Latihan Audio Dialog", turns, promptText = "Klik untuk mengetahui jawaban" }: DialogRevealProps) {
  const [openStates, setOpenStates] = useState(() => turns.map((turn) => !turn.initiallyHidden));

  const toggle = (index: number) => {
    setOpenStates((prev) => prev.map((open, i) => (i === index ? !open : open)));
  };

  return (
    <section className="space-y-3 rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
      <h4 className="text-sm font-black text-[#173B64]">{title}</h4>
      <div className="space-y-2">
        {turns.map((turn, index) => {
          const isOpen = openStates[index];
          return (
            <article key={`${turn.label}-${index}`} className="rounded border border-black/10 bg-white p-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#173B64]">{turn.label}</p>
                {turn.initiallyHidden ? (
                  <button
                    type="button"
                    onClick={() => toggle(index)}
                    className="text-xs font-semibold text-[#4C8EE2] underline"
                  >
                    {isOpen ? "Sembunyikan" : promptText}
                  </button>
                ) : null}
              </div>
              {isOpen ? (
                <RichText text={turn.content} className="mt-2 text-sm text-slate-700" />
              ) : (
                turn.initiallyHidden ? <p className="mt-2 text-xs text-slate-500">{promptText}</p> : null
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
