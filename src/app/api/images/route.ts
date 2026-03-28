import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const MAX_IMAGE_SIZE = 14 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function POST(request: Request) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error === "UNAUTHORIZED") {
    return NextResponse.json({ message: "Harus login" }, { status: 401 });
  }
  if (adminCheck.error === "FORBIDDEN") {
    return NextResponse.json({ message: "Khusus admin" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || typeof file === "string" || typeof (file as Blob).arrayBuffer !== "function") {
    return NextResponse.json({ message: "File gambar wajib dipilih" }, { status: 400 });
  }

  const uploadFile = file as File;

  if (!ALLOWED_IMAGE_TYPES.has(uploadFile.type)) {
    return NextResponse.json({ message: "Format gambar harus PNG, JPG, atau WEBP" }, { status: 400 });
  }

  if (uploadFile.size > MAX_IMAGE_SIZE) {
    return NextResponse.json({ message: "Ukuran gambar maksimal 14MB" }, { status: 400 });
  }

  const bytes = await uploadFile.arrayBuffer();

  const image = await prisma.uploadedImage.create({
    data: {
      fileName: uploadFile.name,
      mimeType: uploadFile.type,
      data: Buffer.from(bytes),
    },
  });

  return NextResponse.json({
    image: {
      id: image.id,
      fileName: image.fileName,
      url: `/api/images/${image.id}`,
    },
  });
}
