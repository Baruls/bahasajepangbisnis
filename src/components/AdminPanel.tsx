"use client";

import { FormEvent, Fragment, useEffect, useMemo, useState } from "react";

type AdminUser = {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  role: "USER" | "ADMIN";
  status: "ACTIVE" | "DISABLED" | "BANNED";
  progressCount: number;
  ratingCount: number;
  averageRating: number;
  createdAt: string;
  completedModules: Array<{
    moduleId: string;
    moduleTitle: string;
    moduleTitleJa: string;
    completedAt: string;
  }>;
  ratings: Array<{
    moduleId: string;
    moduleTitle: string;
    moduleTitleJa: string;
    rating: number;
    updatedAt: string;
  }>;
};

type AdminModule = {
  id: string;
  title: string;
  titleJa: string;
  isPublished: boolean;
  completedUsers: number;
  ratingUsers: number;
  averageRating: number;
};

type OverviewResponse = {
  unlockedTopicCount: number;
  users: AdminUser[];
  modules: AdminModule[];
};

export function AdminPanel() {
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [unlockCount, setUnlockCount] = useState("1");
  const [pendingUsers, setPendingUsers] = useState<Record<string, { role: "USER" | "ADMIN"; status: "ACTIVE" | "DISABLED" | "BANNED" }>>({});
  const [openUserDetailId, setOpenUserDetailId] = useState<string | null>(null);
  const [newUser, setNewUser] = useState({
    email: "",
    username: "",
    firstName: "",
    lastName: "",
    password: "",
    role: "USER" as "USER" | "ADMIN",
    status: "ACTIVE" as "ACTIVE" | "DISABLED" | "BANNED",
  });

  const loadOverview = async () => {
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/admin/overview");
    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal memuat data admin");
      setLoading(false);
      return;
    }

    setOverview(payload);
    setUnlockCount(String(payload.unlockedTopicCount || 1));
    setPendingUsers(
      Object.fromEntries(
        payload.users.map((user: AdminUser) => [user.id, { role: user.role, status: user.status }]),
      ),
    );
    setLoading(false);
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  const totalProgress = useMemo(
    () => overview?.users.reduce((sum, user) => sum + user.progressCount, 0) || 0,
    [overview],
  );

  const saveUnlockSetting = async () => {
    const value = Number(unlockCount);
    if (Number.isNaN(value) || value < 1) {
      setMessage("Jumlah topik terbuka minimal 1.");
      return;
    }

    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unlockedTopicCount: value }),
    });
    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal menyimpan pengaturan unlock topik");
      return;
    }

    setMessage("Pengaturan unlock topik berhasil disimpan.");
    await loadOverview();
  };

  const saveUser = async (userId: string) => {
    const pending = pendingUsers[userId];
    if (!pending) {
      return;
    }

    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pending),
    });
    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal memperbarui user");
      return;
    }

    setMessage("Data user berhasil diperbarui.");
    await loadOverview();
  };

  const deleteUser = async (userId: string, label: string) => {
    const typed = window.prompt(`Ketik username (${label}) untuk konfirmasi hapus akun permanen:`) || "";
    if (typed.trim() !== label) {
      setMessage("Konfirmasi username tidak cocok. Hapus user dibatalkan.");
      return;
    }

    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmUsername: typed.trim() }),
    });
    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal menghapus user");
      return;
    }

    setMessage("User berhasil dihapus.");
    await loadOverview();
  };

  const archiveUser = async (userId: string, label: string) => {
    const confirmed = window.confirm(`Arsipkan akun ${label}? User akan dinonaktifkan (soft delete).`);
    if (!confirmed) {
      return;
    }

    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "DISABLED" }),
    });
    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal mengarsipkan user");
      return;
    }

    setMessage("User berhasil diarsipkan (status DISABLED).");
    await loadOverview();
  };

  const resetUserPassword = async (userId: string, label: string) => {
    const newPassword = window.prompt(`Masukkan password baru untuk ${label} (minimal 8 karakter):`) || "";
    if (!newPassword) {
      return;
    }

    if (newPassword.length < 8) {
      setMessage("Password baru minimal 8 karakter.");
      return;
    }

    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPassword }),
    });
    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal reset password user");
      return;
    }

    setMessage("Password user berhasil direset.");
  };

  const createUser = async (event: FormEvent) => {
    event.preventDefault();

    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    });
    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal membuat akun");
      return;
    }

    setMessage("Akun baru berhasil dibuat.");
    setNewUser({
      email: "",
      username: "",
      firstName: "",
      lastName: "",
      password: "",
      role: "USER",
      status: "ACTIVE",
    });
    await loadOverview();
  };

  if (loading) {
    return <p className="text-sm text-slate-600">Memuat data admin...</p>;
  }

  return (
    <div className="space-y-4">
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded border border-[#A3C4EB] bg-white p-3">
          <p className="text-xs text-slate-500">Total User</p>
          <p className="text-2xl font-black text-[#173B64]">{overview?.users.length || 0}</p>
        </div>
        <div className="rounded border border-[#A3C4EB] bg-white p-3">
          <p className="text-xs text-slate-500">Total Progress Tercatat</p>
          <p className="text-2xl font-black text-[#173B64]">{totalProgress}</p>
        </div>
        <div className="rounded border border-[#A3C4EB] bg-white p-3">
          <p className="text-xs text-slate-500">Total Topik</p>
          <p className="text-2xl font-black text-[#173B64]">{overview?.modules.length || 0}</p>
        </div>
      </section>

      <section className="rounded border border-[#A3C4EB] bg-white p-4">
        <h2 className="text-lg font-black text-[#173B64]">Pengaturan Unlock Topik</h2>
        <p className="mt-1 text-sm text-slate-600">Jumlah topik minimum yang dibuka untuk semua user.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="number"
            min={1}
            value={unlockCount}
            onChange={(event) => setUnlockCount(event.target.value)}
            className="input w-40"
          />
          <button type="button" onClick={() => void saveUnlockSetting()} className="rounded bg-[#173B64] px-3 py-2 text-sm font-semibold text-white">
            Simpan
          </button>
        </div>
      </section>

      <section className="rounded border border-[#A3C4EB] bg-white p-4">
        <h2 className="text-lg font-black text-[#173B64]">Buat Akun Baru</h2>
        <form onSubmit={createUser} className="mt-3 grid gap-2 sm:grid-cols-2">
          <input value={newUser.email} onChange={(event) => setNewUser((prev) => ({ ...prev, email: event.target.value }))} placeholder="Email" className="input" required />
          <input value={newUser.username} onChange={(event) => setNewUser((prev) => ({ ...prev, username: event.target.value }))} placeholder="Username" className="input" required />
          <input value={newUser.firstName} onChange={(event) => setNewUser((prev) => ({ ...prev, firstName: event.target.value }))} placeholder="Nama depan" className="input" required />
          <input value={newUser.lastName} onChange={(event) => setNewUser((prev) => ({ ...prev, lastName: event.target.value }))} placeholder="Nama belakang" className="input" required />
          <input value={newUser.password} type="password" onChange={(event) => setNewUser((prev) => ({ ...prev, password: event.target.value }))} placeholder="Password minimal 8 karakter" className="input" required />
          <div className="grid grid-cols-2 gap-2">
            <select value={newUser.role} onChange={(event) => setNewUser((prev) => ({ ...prev, role: event.target.value as "USER" | "ADMIN" }))} className="input">
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <select value={newUser.status} onChange={(event) => setNewUser((prev) => ({ ...prev, status: event.target.value as "ACTIVE" | "DISABLED" | "BANNED" }))} className="input">
              <option value="ACTIVE">ACTIVE</option>
              <option value="DISABLED">DISABLED</option>
              <option value="BANNED">BANNED</option>
            </select>
          </div>
          <button type="submit" className="rounded bg-[#4C8EE2] px-3 py-2 text-sm font-semibold text-white sm:col-span-2">
            Buat Akun
          </button>
        </form>
      </section>

      <section className="rounded border border-[#A3C4EB] bg-white p-4">
        <h2 className="text-lg font-black text-[#173B64]">Manajemen User</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full border border-black/20 text-sm">
            <thead className="bg-[#F6FAFF]">
              <tr>
                <th className="border border-black/20 px-2 py-1 text-left">User</th>
                <th className="border border-black/20 px-2 py-1 text-left">Role</th>
                <th className="border border-black/20 px-2 py-1 text-left">Status</th>
                <th className="border border-black/20 px-2 py-1 text-left">Progress</th>
                <th className="border border-black/20 px-2 py-1 text-left">Rating</th>
                <th className="border border-black/20 px-2 py-1 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {overview?.users.map((user) => (
                <Fragment key={user.id}>
                  <tr key={user.id}>
                    <td className="border border-black/20 px-2 py-1">
                      <p className="font-semibold">{user.firstName} {user.lastName}</p>
                      <p className="text-xs text-slate-500">{user.username} • {user.email}</p>
                    </td>
                    <td className="border border-black/20 px-2 py-1">
                      <select value={pendingUsers[user.id]?.role || user.role} onChange={(event) => setPendingUsers((prev) => ({ ...prev, [user.id]: { ...(prev[user.id] || { role: user.role, status: user.status }), role: event.target.value as "USER" | "ADMIN" } }))} className="input">
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="border border-black/20 px-2 py-1">
                      <select value={pendingUsers[user.id]?.status || user.status} onChange={(event) => setPendingUsers((prev) => ({ ...prev, [user.id]: { ...(prev[user.id] || { role: user.role, status: user.status }), status: event.target.value as "ACTIVE" | "DISABLED" | "BANNED" } }))} className="input">
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="DISABLED">DISABLED</option>
                        <option value="BANNED">BANNED</option>
                      </select>
                    </td>
                    <td className="border border-black/20 px-2 py-1">{user.progressCount}</td>
                    <td className="border border-black/20 px-2 py-1">{user.averageRating} ({user.ratingCount})</td>
                    <td className="border border-black/20 px-2 py-1">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => void saveUser(user.id)} className="rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white">
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => setOpenUserDetailId((prev) => (prev === user.id ? null : user.id))}
                          className="rounded bg-[#4C8EE2] px-3 py-1 text-xs font-semibold text-white"
                        >
                          {openUserDetailId === user.id ? "Tutup Detail" : "Detail"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteUser(user.id, user.username)}
                          className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => void archiveUser(user.id, user.username)}
                          className="rounded bg-amber-600 px-3 py-1 text-xs font-semibold text-white"
                        >
                          Arsipkan
                        </button>
                        <button
                          type="button"
                          onClick={() => void resetUserPassword(user.id, user.username)}
                          className="rounded bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
                        >
                          Reset Password
                        </button>
                      </div>
                    </td>
                  </tr>
                  {openUserDetailId === user.id ? (
                    <tr key={`${user.id}-detail`}>
                      <td colSpan={6} className="border border-black/20 bg-[#F6FAFF] px-3 py-3">
                        <div className="grid gap-3 md:grid-cols-2">
                          <section className="rounded border border-[#A3C4EB] bg-white p-3">
                            <h3 className="font-bold text-[#173B64]">Info Akun</h3>
                            <p className="mt-1 text-sm text-slate-700">Dibuat: {new Date(user.createdAt).toLocaleString("id-ID")}</p>
                            <p className="text-sm text-slate-700">Role: {user.role}</p>
                            <p className="text-sm text-slate-700">Status: {user.status}</p>
                          </section>

                          <section className="rounded border border-[#A3C4EB] bg-white p-3">
                            <h3 className="font-bold text-[#173B64]">Topik Selesai</h3>
                            {user.completedModules.length === 0 ? (
                              <p className="mt-1 text-sm text-slate-600">Belum ada topik yang diselesaikan.</p>
                            ) : (
                              <ul className="mt-1 space-y-1 text-sm text-slate-700">
                                {user.completedModules.map((row) => (
                                  <li key={`${user.id}-${row.moduleId}-${row.completedAt}`}>
                                    {row.moduleTitle} • {row.moduleTitleJa} - {new Date(row.completedAt).toLocaleString("id-ID")}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </section>

                          <section className="rounded border border-[#A3C4EB] bg-white p-3 md:col-span-2">
                            <h3 className="font-bold text-[#173B64]">Rating yang Diberikan User</h3>
                            {user.ratings.length === 0 ? (
                              <p className="mt-1 text-sm text-slate-600">User belum memberi rating.</p>
                            ) : (
                              <div className="mt-1 overflow-x-auto">
                                <table className="min-w-full border border-black/20 text-sm">
                                  <thead className="bg-[#F6FAFF]">
                                    <tr>
                                      <th className="border border-black/20 px-2 py-1 text-left">Topik</th>
                                      <th className="border border-black/20 px-2 py-1 text-left">Rating</th>
                                      <th className="border border-black/20 px-2 py-1 text-left">Waktu</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {user.ratings.map((row) => (
                                      <tr key={`${user.id}-rating-${row.moduleId}-${row.updatedAt}`}>
                                        <td className="border border-black/20 px-2 py-1">{row.moduleTitle} • {row.moduleTitleJa}</td>
                                        <td className="border border-black/20 px-2 py-1">{row.rating}/5</td>
                                        <td className="border border-black/20 px-2 py-1">{new Date(row.updatedAt).toLocaleString("id-ID")}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </section>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded border border-[#A3C4EB] bg-white p-4">
        <h2 className="text-lg font-black text-[#173B64]">Ringkasan Modul (Progress & Rating)</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full border border-black/20 text-sm">
            <thead className="bg-[#F6FAFF]">
              <tr>
                <th className="border border-black/20 px-2 py-1 text-left">Topik</th>
                <th className="border border-black/20 px-2 py-1 text-left">Published</th>
                <th className="border border-black/20 px-2 py-1 text-left">User Selesai</th>
                <th className="border border-black/20 px-2 py-1 text-left">Avg Rating</th>
              </tr>
            </thead>
            <tbody>
              {overview?.modules.map((module) => (
                <tr key={module.id}>
                  <td className="border border-black/20 px-2 py-1">{module.title} • {module.titleJa}</td>
                  <td className="border border-black/20 px-2 py-1">{module.isPublished ? "Ya" : "Tidak"}</td>
                  <td className="border border-black/20 px-2 py-1">{module.completedUsers}</td>
                  <td className="border border-black/20 px-2 py-1">{module.averageRating} ({module.ratingUsers})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {message ? <p className="text-sm text-[#173B64]">{message}</p> : null}
    </div>
  );
}
