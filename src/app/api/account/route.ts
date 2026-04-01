import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireUser, authCookieName } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const userCheck = await requireUser();
  if (userCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (userCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Akun tidak aktif" }, { status: 403 });
  }

  const user = await prisma.user.findUnique({
    where: { id: userCheck.user.id },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      city: true,
      country: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const userCheck = await requireUser();
  if (userCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (userCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Akun tidak aktif" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));

  const email = String(body.email || "").trim().toLowerCase();
  const username = String(body.username || "").trim();
  const firstName = String(body.firstName || "").trim();
  const lastName = String(body.lastName || "").trim();
  const city = String(body.city || "").trim();
  const country = String(body.country || "").trim();

  if (!email || !username || !firstName || !lastName) {
    return NextResponse.json({ message: "Data profil belum lengkap" }, { status: 400 });
  }

  const existing = await prisma.user.findFirst({
    where: {
      id: { not: userCheck.user.id },
      OR: [{ email }, { username }],
    },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json({ message: "Email atau username sudah dipakai akun lain" }, { status: 409 });
  }

  const updated = await prisma.user.update({
    where: { id: userCheck.user.id },
    data: {
      email,
      username,
      firstName,
      lastName,
      city: city || null,
      country: country || null,
    },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      city: true,
      country: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(request: Request) {
  const userCheck = await requireUser();
  if (userCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (userCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Akun tidak aktif" }, { status: 403 });
  }

  const userId = userCheck.user.id;

  const body = await request.json().catch(() => ({}));
  const confirmUsername = String(body.confirmUsername || "").trim();
  if (!confirmUsername || confirmUsername !== userCheck.user.username) {
    return NextResponse.json({ message: "Konfirmasi username tidak cocok" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.module.updateMany({ where: { authorId: userId }, data: { authorId: null } }),
    prisma.user.delete({ where: { id: userId } }),
  ]);

  const store = await cookies();
  store.delete(authCookieName);

  return NextResponse.json({ success: true });
}
