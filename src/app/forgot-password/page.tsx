"use client";

import { FormEvent, useState } from "react";
import { AuthCard } from "@/components/AuthCard";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [message, setMessage] = useState("");
  const [token, setToken] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage("");
    setToken("");

    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier }),
    });

    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal memproses");
      return;
    }

    setMessage(payload.message || "Berhasil");
    setToken(payload.resetToken || "");
  };

  return (
    <main className="min-h-[calc(100vh-60px)] bg-[url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center p-5">
      <AuthCard title="Lupa kata sandi" subtitle="Masukkan nama pengguna atau email Anda.">
        <form onSubmit={submit} className="space-y-3">
          <input
            className="input"
            placeholder="Nama pengguna / Alamat email"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            required
          />
          <button className="rounded bg-[#B87D5C] px-4 py-2 text-sm font-bold text-white">Cari</button>
        </form>

        {message ? <p className="text-sm text-[#173B64]">{message}</p> : null}
        {token ? (
          <p className="rounded bg-[#FFDE70] p-3 text-xs text-[#173B64]">
            Token reset demo: <span className="font-bold">{token}</span>
          </p>
        ) : null}
      </AuthCard>
    </main>
  );
}
