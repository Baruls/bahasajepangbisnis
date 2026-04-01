import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (adminCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Khusus admin" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));

  const role = body.role === "ADMIN" ? "ADMIN" : body.role === "USER" ? "USER" : undefined;
  const status =
    body.status === "ACTIVE" || body.status === "DISABLED" || body.status === "BANNED"
      ? body.status
      : undefined;
  const password = typeof body.password === "string" ? body.password : undefined;

  if (!role && !status && !password) {
    return NextResponse.json({ message: "Tidak ada perubahan" }, { status: 400 });
  }

  if (password && password.length < 8) {
    return NextResponse.json({ message: "Password baru minimal 8 karakter" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) {
    return NextResponse.json({ message: "User tidak ditemukan" }, { status: 404 });
  }

  const passwordHash = password ? await bcrypt.hash(password, 10) : undefined;

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(role ? { role } : {}),
      ...(status ? { status } : {}),
      ...(passwordHash ? { passwordHash } : {}),
    },
    select: {
      id: true,
      role: true,
      status: true,
    },
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(request: Request, context: RouteContext) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (adminCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Khusus admin" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const confirmUsername = String(body.confirmUsername || "").trim();

  if (id === adminCheck.user.id) {
    return NextResponse.json({ message: "Admin tidak bisa menghapus akun sendiri dari panel admin" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, username: true } });
  if (!user) {
    return NextResponse.json({ message: "User tidak ditemukan" }, { status: 404 });
  }

  if (!confirmUsername || confirmUsername !== user.username) {
    return NextResponse.json({ message: "Konfirmasi username tidak cocok" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.module.updateMany({ where: { authorId: id }, data: { authorId: null } }),
    prisma.user.delete({ where: { id } }),
  ]);

  return NextResponse.json({ success: true });
}
