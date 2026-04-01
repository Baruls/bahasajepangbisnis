"use client";

import { useRef, useState } from "react";

type AudioPlayButtonProps = {
  audioUrl?: string | null;
  fallbackText?: string | null;
};

export function AudioPlayButton({ audioUrl, fallbackText }: AudioPlayButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const toSpeechText = (value: string) =>
    value
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(div|p|li)>/gi, "\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;|&#160;|&#xA0;/gi, " ")
      .replace(/\u00A0/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

  const play = () => {
    if (audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(audioUrl);
        audioRef.current.onended = () => setPlaying(false);
      }

      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.play();
        setPlaying(true);
      }
      return;
    }

    if (fallbackText && "speechSynthesis" in window) {
      const speechText = toSpeechText(fallbackText);
      if (!speechText) {
        alert("Audio belum tersedia. Silakan isi URL audio di halaman ubah materi.");
        return;
      }

      const utterance = new SpeechSynthesisUtterance(speechText);
      utterance.lang = "ja-JP";
      utterance.rate = 0.92;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      return;
    }

    alert("Audio belum tersedia. Silakan isi URL audio di halaman ubah materi.");
  };

  return (
    <button
      type="button"
      onClick={play}
      className="rounded bg-[#173B64] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
    >
      {playing ? "⏸ Pause Suara" : "🔊 Putar Suara"}
    </button>
  );
}
