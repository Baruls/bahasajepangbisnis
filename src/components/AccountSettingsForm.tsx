"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type AccountUser = {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  city: string | null;
  country: string | null;
  role: "USER" | "ADMIN";
  status: "ACTIVE" | "DISABLED" | "BANNED";
  createdAt: string;
};

export function AccountSettingsForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState<AccountUser | null>(null);
  const [form, setForm] = useState({
    email: "",
    username: "",
    firstName: "",
    lastName: "",
    city: "",
    country: "",
  });

  const load = async () => {
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/account");
    const payload = await res.json();
    if (!res.ok || !payload.user) {
      setMessage(payload.message || "Gagal memuat profil");
      setLoading(false);
      return;
    }

    const nextUser = payload.user as AccountUser;
    setUser(nextUser);
    setForm({
      email: nextUser.email || "",
      username: nextUser.username || "",
      firstName: nextUser.firstName || "",
      lastName: nextUser.lastName || "",
      city: nextUser.city || "",
      country: nextUser.country || "",
    });
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal menyimpan profil");
      setSaving(false);
      return;
    }

    setMessage("Profil berhasil diperbarui.");
    setSaving(false);
    await load();
  };

  const deleteAccount = async () => {
    if (!user) {
      return;
    }

    const typed = window.prompt(`Ketik username (${user.username}) untuk konfirmasi hapus akun:`) || "";
    if (typed.trim() !== user.username) {
      setMessage("Konfirmasi username tidak cocok. Hapus akun dibatalkan.");
      return;
    }

    const res = await fetch("/api/account", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmUsername: typed.trim() }),
    });
    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal menghapus akun");
      return;
    }

    router.push("/login");
    router.refresh();
  };

  if (loading) {
    return <p className="text-sm text-slate-600">Memuat profil...</p>;
  }

  return (
    <div className="space-y-4">
      <section className="rounded border border-[#A3C4EB] bg-white p-4">
        <h2 className="text-lg font-black text-[#173B64]">Informasi Akun</h2>
        {user ? (
          <p className="mt-1 text-sm text-slate-600">
            Role: {user.role} • Status: {user.status} • Terdaftar: {new Date(user.createdAt).toLocaleString("id-ID")}
          </p>
        ) : null}
      </section>

      <section className="rounded border border-[#A3C4EB] bg-white p-4">
        <h2 className="text-lg font-black text-[#173B64]">Ubah Profil</h2>
        <form onSubmit={save} className="mt-3 grid gap-2 sm:grid-cols-2">
          <input value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} placeholder="Email" className="input" required />
          <input value={form.username} onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))} placeholder="Username" className="input" required />
          <input value={form.firstName} onChange={(event) => setForm((prev) => ({ ...prev, firstName: event.target.value }))} placeholder="Nama depan" className="input" required />
          <input value={form.lastName} onChange={(event) => setForm((prev) => ({ ...prev, lastName: event.target.value }))} placeholder="Nama belakang" className="input" required />
          <input value={form.city} onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))} placeholder="Kota" className="input" />
          <input value={form.country} onChange={(event) => setForm((prev) => ({ ...prev, country: event.target.value }))} placeholder="Negara" className="input" />
          <button type="submit" disabled={saving} className="rounded bg-[#173B64] px-3 py-2 text-sm font-semibold text-white sm:col-span-2">
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </form>
      </section>

      <section className="rounded border border-rose-300 bg-rose-50 p-4">
        <h2 className="text-lg font-black text-rose-700">Zona Berbahaya</h2>
        <p className="mt-1 text-sm text-rose-700">Hapus akun akan menghapus progres dan rating akun ini.</p>
        <button type="button" onClick={() => void deleteAccount()} className="mt-3 rounded bg-rose-600 px-3 py-2 text-sm font-semibold text-white">
          Hapus Akun Saya
        </button>
      </section>

      {message ? <p className="text-sm text-[#173B64]">{message}</p> : null}
    </div>
  );
}
