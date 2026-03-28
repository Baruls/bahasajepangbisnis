import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { identifier } = await request.json();

  if (!identifier || typeof identifier !== "string") {
    return NextResponse.json({ message: "Masukkan username atau email" }, { status: 400 });
  }

  const user = await prisma.user.findFirst({
    where: { OR: [{ email: identifier }, { username: identifier }] },
  });

  if (!user) {
    return NextResponse.json({ message: "Akun tidak ditemukan" }, { status: 404 });
  }

  const token = randomUUID();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30);

  await prisma.passwordResetToken.create({
    data: {
      token,
      userId: user.id,
      expiresAt,
    },
  });

  return NextResponse.json({
    message: "Token reset berhasil dibuat (mode demo).",
    resetToken: token,
    expiredAt: expiresAt.toISOString(),
  });
}
