"use client";

import { useRouter } from "next/navigation";

export function ModuleDeleteButton({ moduleId }: { moduleId: string }) {
  const router = useRouter();

  const handleDelete = async () => {
    const ok = window.confirm("Hapus materi ini?");
    if (!ok) return;

    const res = await fetch(`/api/modules/${moduleId}`, { method: "DELETE" });
    if (!res.ok) {
      alert("Gagal menghapus materi");
      return;
    }

    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="rounded bg-rose-500 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-600"
    >
      Hapus
    </button>
  );
}
