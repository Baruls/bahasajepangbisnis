"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthCard } from "@/components/AuthCard";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    city: "",
    country: "",
  });
  const [message, setMessage] = useState("");

  const update = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Registrasi gagal");
      return;
    }

    router.push("/login");
  };

  return (
    <main className="min-h-[calc(100vh-60px)] bg-[url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center p-5">
      <AuthCard title="Akun baru" subtitle="Kata sandi minimal 8 karakter, terdiri atas huruf besar, huruf kecil, angka, dan simbol.">
        <form onSubmit={submit} className="grid gap-3">
          <input className="input" placeholder="Nama pengguna" value={form.username} onChange={(e) => update("username", e.target.value)} required />
          <input className="input" type="password" placeholder="Kata sandi" value={form.password} onChange={(e) => update("password", e.target.value)} required />
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
          <input className="input" placeholder="Nama depan" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} required />
          <input className="input" placeholder="Nama belakang" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} required />
          <input className="input" placeholder="Kota" value={form.city} onChange={(e) => update("city", e.target.value)} />
          <input className="input" placeholder="Negara" value={form.country} onChange={(e) => update("country", e.target.value)} />

          <div className="flex gap-2">
            <button className="rounded bg-[#B87D5C] px-4 py-2 text-sm font-bold text-white">Buat akun saya</button>
            <Link href="/login" className="rounded bg-slate-300 px-4 py-2 text-sm font-bold text-slate-700">
              Batal
            </Link>
          </div>
        </form>

        {message ? <p className="text-sm text-rose-600">{message}</p> : null}
      </AuthCard>
    </main>
  );
}
