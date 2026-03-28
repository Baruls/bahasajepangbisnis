"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type MeResponse = {
  user?: {
    id: string;
    username: string;
    firstName: string;
  } | null;
};

export function TopNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<MeResponse["user"]>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: MeResponse) => setUser(data.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/30 bg-[#173B64]/90 text-white backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-sm font-bold tracking-wide sm:text-lg">
          PBJ • Bahasa Jepang Bisnis
        </Link>
        <nav className="flex items-center gap-2 text-xs sm:text-sm">
          <Link href="/" className="rounded px-2 py-1 hover:bg-white/10">
            Beranda
          </Link>
          <Link href="/materi" className="rounded px-2 py-1 hover:bg-white/10">
            Materi
          </Link>
          {!user ? (
            <>
              <Link href="/login" className="rounded px-2 py-1 hover:bg-white/10">
                Masuk
              </Link>
              <Link href="/register" className="rounded px-2 py-1 hover:bg-white/10">
                Daftar
              </Link>
            </>
          ) : (
            <>
              <span className="hidden sm:inline">Halo, {user.firstName}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded bg-white/15 px-3 py-1 font-semibold hover:bg-white/25"
              >
                Keluar
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
