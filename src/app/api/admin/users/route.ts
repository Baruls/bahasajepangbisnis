import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (adminCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Khusus admin" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));

  const email = String(body.email || "").trim().toLowerCase();
  const username = String(body.username || "").trim();
  const firstName = String(body.firstName || "").trim();
  const lastName = String(body.lastName || "").trim();
  const password = String(body.password || "");
  const role = body.role === "ADMIN" ? "ADMIN" : "USER";
  const status = body.status === "DISABLED" || body.status === "BANNED" ? body.status : "ACTIVE";

  if (!email || !username || !firstName || !lastName || password.length < 8) {
    return NextResponse.json({ message: "Data akun tidak valid" }, { status: 400 });
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json({ message: "Email atau username sudah dipakai" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      username,
      firstName,
      lastName,
      passwordHash,
      role,
      status,
    },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
    },
  });

  return NextResponse.json({ user }, { status: 201 });
}
