"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type MeResponse = {
  user?: {
    id: string;
    username: string;
    firstName: string;
    role: "USER" | "ADMIN";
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

  const isActivePath = (target: string) => {
    if (target === "/") {
      return pathname === "/";
    }
    return pathname === target || pathname.startsWith(`${target}/`);
  };

  const navItemClass = (target: string) => {
    const base = "inline-flex min-h-9 items-center rounded px-2.5 py-1.5 transition-colors sm:min-h-0 sm:px-2 sm:py-1";
    const hover = "hover:bg-[#FFDE70]/25 hover:text-[#FFDE70]";
    const active = "bg-[#FFDE70]/30 text-[#FFDE70] font-semibold shadow-[inset_0_-2px_0_0_#FFDE70]";
    return `${base} ${hover} ${isActivePath(target) ? active : ""}`.trim();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/30 bg-[#173B64]/90 text-white backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-sm font-bold tracking-wide sm:text-lg">
          <Image
            src="/assets/home/imgbar.png"
            alt="PBJ"
            width={56}
            height={30}
            className="h-[22px] w-auto rounded-sm object-contain"
            priority
          />
          <span>Bahasa Jepang Bisnis</span>
        </Link>
        <nav className="flex items-center gap-1 text-xs sm:gap-2 sm:text-sm">
          <Link href="/" className={navItemClass("/")}>
            Beranda
          </Link>
          <Link href="/materi" className={navItemClass("/materi")}>
            Materi
          </Link>
          {user?.role === "ADMIN" ? (
            <Link href="/admin" className={navItemClass("/admin")}>
              Admin
            </Link>
          ) : null}
          {user ? (
            <Link href="/settings" className={navItemClass("/settings")} aria-label="Pengaturan">
              <span className="inline-flex items-center gap-1.5">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.6h.1a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.6 1z" />
                </svg>
                <span className="hidden sm:inline">Pengaturan</span>
              </span>
            </Link>
          ) : null}
          {!user ? (
            <>
              <Link href="/login" className={navItemClass("/login")}>
                Masuk
              </Link>
              <Link href="/register" className={navItemClass("/register")}>
                Daftar
              </Link>
            </>
          ) : (
            <>
              <span className="hidden sm:inline">Halo, {user.firstName}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-9 items-center rounded bg-white/15 px-3 py-1.5 font-semibold hover:bg-white/25 sm:min-h-0 sm:py-1"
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
