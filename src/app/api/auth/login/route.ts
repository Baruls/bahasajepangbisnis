import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { authCookieName, signSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Data login tidak valid" }, { status: 400 });
  }

  const { identifier, password } = parsed.data;

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: identifier }, { username: identifier }],
    },
  });

  if (!user) {
    return NextResponse.json({ message: "Akun tidak ditemukan" }, { status: 404 });
  }

  if (user.status === "DISABLED") {
    return NextResponse.json({ message: "Akun dinonaktifkan admin" }, { status: 403 });
  }

  if (user.status === "BANNED") {
    return NextResponse.json({ message: "Akun diblokir permanen" }, { status: 403 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ message: "Password salah" }, { status: 401 });
  }

  const token = signSession({
    userId: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
  });

  const store = await cookies();
  store.set(authCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({ message: "Login berhasil" });
}
