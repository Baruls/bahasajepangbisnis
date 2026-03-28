"use client";

import { useMemo, useState } from "react";

type ModuleRatingProps = {
  moduleId: string;
  onChange?: (value: number) => void;
};

export function ModuleRating({ moduleId, onChange }: ModuleRatingProps) {
  const key = useMemo(() => `module-rating-${moduleId}`, [moduleId]);
  const [rating, setRating] = useState(() => {
    if (typeof window === "undefined") {
      return 0;
    }
    const saved = Number(localStorage.getItem(key) || "0");
    return Number.isNaN(saved) ? 0 : saved;
  });

  const choose = (value: number) => {
    setRating(value);
    localStorage.setItem(key, String(value));
    onChange?.(value);
  };

  return (
    <section className="rounded-xl border border-[#A3C4EB] bg-white p-5 shadow-sm">
      <h2 className="text-xl font-black text-[#173B64]">Penilaian Akhir (Bintang 1–5)</h2>
      <p className="mt-1 text-sm text-slate-600">Nilai pemahaman Anda untuk topik ini.</p>
      <div className="mt-3 flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => choose(value)}
            className={`text-3xl ${value <= rating ? "text-yellow-400" : "text-slate-300"}`}
            aria-label={`Bintang ${value}`}
          >
            ★
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm font-semibold text-[#173B64]">Nilai Anda: {rating}/5</p>
    </section>
  );
}
