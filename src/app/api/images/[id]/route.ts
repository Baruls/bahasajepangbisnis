import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, context: RouteContext) {
  const { id } = await context.params;
  const image = await prisma.uploadedImage.findUnique({ where: { id } });

  if (!image) {
    return new Response("Gambar tidak ditemukan", { status: 404 });
  }

  return new Response(Buffer.from(image.data), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "public, max-age=86400",
      "Content-Disposition": `inline; filename="${encodeURIComponent(image.fileName)}"`,
    },
  });
}
