import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const userCheck = await requireUser();
  if (userCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (userCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Akun tidak aktif" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const moduleId = typeof body.moduleId === "string" ? body.moduleId : "";
  if (!moduleId) {
    return NextResponse.json({ message: "moduleId wajib diisi" }, { status: 400 });
  }

  const module = await prisma.module.findUnique({
    where: { id: moduleId },
    select: { id: true },
  });
  if (!module) {
    return NextResponse.json({ message: "Materi tidak ditemukan" }, { status: 404 });
  }

  await prisma.userModuleProgress.upsert({
    where: {
      userId_moduleId: {
        userId: userCheck.user.id,
        moduleId,
      },
    },
    update: { completedAt: new Date() },
    create: {
      userId: userCheck.user.id,
      moduleId,
      completedAt: new Date(),
    },
  });

  return NextResponse.json({ success: true });
}
