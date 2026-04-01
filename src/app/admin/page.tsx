import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { AdminPanel } from "@/components/AdminPanel";

export default async function AdminPage() {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    redirect("/login");
  }

  return (
    <main className="min-h-[calc(100vh-60px)] bg-[#F6FAFF]">
      <section className="modules-top-bg border-b border-white/40">
        <div className="mx-auto max-w-6xl px-4 pb-7 pt-3">
          <div className="max-w-3xl rounded-xl border border-white/25 bg-[#173B64]/55 px-5 py-3 text-white backdrop-blur-sm">
            <p className="text-[11px] tracking-[0.2em] text-[#FFDE70]">ADMIN</p>
            <h1 className="mt-1 text-3xl font-black">Panel Admin</h1>
            <p className="mt-1 max-w-2xl text-sm text-white/90">
              Kelola akun user, status akun, unlock topik, progress, dan rating pembelajaran.
            </p>
          </div>
        </div>
      </section>

      <section className="modules-bottom-bg">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <AdminPanel />
        </div>
      </section>
    </main>
  );
}
