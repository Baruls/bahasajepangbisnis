import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, context: RouteContext) {
  const { id } = await context.params;
  const audio = await prisma.uploadedAudio.findUnique({ where: { id } });

  if (!audio) {
    return new Response("Audio tidak ditemukan", { status: 404 });
  }

  return new Response(Buffer.from(audio.data), {
    headers: {
      "Content-Type": audio.mimeType,
      "Cache-Control": "public, max-age=86400",
      "Content-Disposition": `inline; filename="${encodeURIComponent(audio.fileName)}"`,
    },
  });
}
