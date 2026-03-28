"use client";

import { useMemo, useState } from "react";

type VoicePracticeProps = {
  phrase: string;
};

type SpeechRecognitionConstructor = new () => {
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
};

export function VoicePractice({ phrase }: VoicePracticeProps) {
  const [spoken, setSpoken] = useState("");
  const [listening, setListening] = useState(false);

  const score = useMemo(() => {
    if (!spoken.trim()) return 0;
    const normalize = (value: string) =>
      value.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();

    const a = normalize(spoken);
    const b = normalize(phrase);
    const aWords = new Set(a.split(" "));
    const bWords = b.split(" ").filter(Boolean);
    const matched = bWords.filter((word) => aWords.has(word)).length;
    return Math.round((matched / Math.max(bWords.length, 1)) * 100);
  }, [spoken, phrase]);

  const speak = () => {
    if (!("speechSynthesis" in window)) {
      alert("Browser belum mendukung text-to-speech");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.lang = "ja-JP";
    utterance.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const listen = () => {
    const SpeechRecognition =
      (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionConstructor })
        .webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Browser belum mendukung speech recognition");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "ja-JP";
    setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || "";
      setSpoken(transcript);
      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.start();
  };

  return (
    <div className="rounded-lg border border-[#A3C4EB] bg-[#F6FAFF] p-4">
      <p className="text-sm text-[#173B64]">
        <span className="font-semibold">Frasa latihan:</span> {phrase}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={speak}
          className="rounded bg-[#173B64] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          🔊 Dengarkan
        </button>
        <button
          type="button"
          onClick={listen}
          className="rounded bg-[#4C8EE2] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          🎤 {listening ? "Mendengarkan..." : "Latihan Bicara"}
        </button>
      </div>
      {spoken ? (
        <p className="mt-3 text-sm">
          Hasil suara: <span className="font-semibold">{spoken}</span> · Kemiripan: {score}%
        </p>
      ) : null}
    </div>
  );
}
