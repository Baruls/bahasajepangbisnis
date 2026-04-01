import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const adminCheck = await requireAdmin();
  if (adminCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (adminCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Khusus admin" }, { status: 403 });
  }

  const setting = await prisma.appSetting.findUnique({ where: { key: "unlockedTopicCount" } });
  return NextResponse.json({ unlockedTopicCount: Number(setting?.value || "1") || 1 });
}

export async function PATCH(request: Request) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (adminCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Khusus admin" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const unlockedTopicCount = Number(body.unlockedTopicCount);

  if (Number.isNaN(unlockedTopicCount) || unlockedTopicCount < 1) {
    return NextResponse.json({ message: "Nilai unlock topik tidak valid" }, { status: 400 });
  }

  await prisma.appSetting.upsert({
    where: { key: "unlockedTopicCount" },
    update: { value: String(Math.floor(unlockedTopicCount)) },
    create: {
      key: "unlockedTopicCount",
      value: String(Math.floor(unlockedTopicCount)),
    },
  });

  return NextResponse.json({ success: true });
}
