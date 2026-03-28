"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthCard } from "@/components/AuthCard";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });

    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal masuk");
      return;
    }

    const nextPath =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("next") || "/materi"
        : "/materi";
    router.push(nextPath);
    router.refresh();
  };

  return (
    <main className="min-h-[calc(100vh-60px)] bg-[url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center p-5">
      <AuthCard title="Masuk ke Materi PBJ" subtitle="Masuk menggunakan nama pengguna atau email.">
        <form onSubmit={submit} className="space-y-3">
          <input
            className="input"
            placeholder="Username / Email"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            required
          />
          <input
            className="input"
            type="password"
            placeholder="Kata sandi"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <button className="rounded bg-[#B87D5C] px-4 py-2 text-sm font-bold text-white hover:opacity-90">
            Masuk
          </button>
        </form>

        <Link href="/forgot-password" className="block text-sm text-[#B87D5C] hover:underline">
          Lupa kata sandi?
        </Link>

        <div className="border-t border-black/10 pt-4">
          <p className="font-bold">Baru pertama kali mengunjungi situs ini?</p>
          <p className="text-sm">Silakan buat akun pengguna terlebih dahulu.</p>
          <Link
            href="/register"
            className="mt-2 inline-block rounded bg-[#A3C4EB] px-3 py-2 text-sm font-bold text-[#173B64]"
          >
            Buat akun
          </Link>
        </div>

        {message ? <p className="text-sm text-rose-600">{message}</p> : null}
      </AuthCard>
    </main>
  );
}
