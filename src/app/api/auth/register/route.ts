import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Data tidak valid" },
      { status: 400 },
    );
  }

  const { email, username, password, firstName, lastName, city, country } =
    parsed.data;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { message: "Email atau username sudah dipakai" },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      email,
      username,
      passwordHash,
      firstName,
      lastName,
      city,
      country,
    },
  });

  return NextResponse.json({ message: "Registrasi berhasil" }, { status: 201 });
}
