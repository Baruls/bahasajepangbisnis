import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const userCheck = await requireUser();
  if (userCheck.error) {
    return NextResponse.json({ rating: 0 }, { status: 200 });
  }

  const url = new URL(request.url);
  const moduleId = url.searchParams.get("moduleId") || "";
  if (!moduleId) {
    return NextResponse.json({ rating: 0 }, { status: 200 });
  }

  const row = await prisma.moduleUserRating.findUnique({
    where: {
      userId_moduleId: {
        userId: userCheck.user.id,
        moduleId,
      },
    },
    select: { rating: true },
  });

  return NextResponse.json({ rating: row?.rating || 0 });
}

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
  const rating = Number(body.rating);

  if (!moduleId || Number.isNaN(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ message: "Data rating tidak valid" }, { status: 400 });
  }

  const module = await prisma.module.findUnique({ where: { id: moduleId }, select: { id: true } });
  if (!module) {
    return NextResponse.json({ message: "Materi tidak ditemukan" }, { status: 404 });
  }

  await prisma.moduleUserRating.upsert({
    where: {
      userId_moduleId: {
        userId: userCheck.user.id,
        moduleId,
      },
    },
    update: { rating },
    create: {
      userId: userCheck.user.id,
      moduleId,
      rating,
    },
  });

  return NextResponse.json({ success: true });
}
