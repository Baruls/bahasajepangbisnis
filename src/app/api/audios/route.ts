import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const MAX_AUDIO_SIZE = 14 * 1024 * 1024;
const ALLOWED_AUDIO_TYPES = new Set(["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/webm"]);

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
    return NextResponse.json({ message: "File audio wajib dipilih" }, { status: 400 });
  }

  const uploadFile = file as File;

  if (!ALLOWED_AUDIO_TYPES.has(uploadFile.type)) {
    return NextResponse.json({ message: "Format audio harus MP3, WAV, OGG, atau WEBM" }, { status: 400 });
  }

  if (uploadFile.size > MAX_AUDIO_SIZE) {
    return NextResponse.json({ message: "Ukuran audio maksimal 14MB" }, { status: 400 });
  }

  const bytes = await uploadFile.arrayBuffer();

  const audio = await prisma.uploadedAudio.create({
    data: {
      fileName: uploadFile.name,
      mimeType: uploadFile.type,
      data: Buffer.from(bytes),
    },
  });

  return NextResponse.json({
    audio: {
      id: audio.id,
      fileName: audio.fileName,
      url: `/api/audios/${audio.id}`,
    },
  });
}
