"use client";

import { useRef, useState } from "react";

type AudioPlayButtonProps = {
  audioUrl?: string | null;
  fallbackText?: string | null;
};

export function AudioPlayButton({ audioUrl, fallbackText }: AudioPlayButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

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
      const utterance = new SpeechSynthesisUtterance(fallbackText);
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
