import { ModuleForm } from "@/components/ModuleForm";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function NewModulePage() {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-8">
      <h1 className="text-3xl font-black text-[#173B64]">Buat Materi Baru</h1>
      <ModuleForm mode="create" />
    </main>
  );
}
