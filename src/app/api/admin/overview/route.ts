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

  const [users, modules, setting] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: {
            moduleProgresses: true,
            moduleRatings: true,
          },
        },
        moduleRatings: {
          select: {
            rating: true,
            updatedAt: true,
            module: {
              select: {
                id: true,
                title: true,
                titleJa: true,
              },
            },
          },
          orderBy: { updatedAt: "desc" },
        },
        moduleProgresses: {
          select: {
            completedAt: true,
            module: {
              select: {
                id: true,
                title: true,
                titleJa: true,
              },
            },
          },
          orderBy: { completedAt: "desc" },
        },
      },
    }),
    prisma.module.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        title: true,
        titleJa: true,
        isPublished: true,
        _count: {
          select: {
            userProgresses: true,
            userRatings: true,
          },
        },
        userRatings: {
          select: { rating: true },
        },
      },
    }),
    prisma.appSetting.findUnique({ where: { key: "unlockedTopicCount" } }),
  ]);

  const safeUsers = users.map((user) => {
    const avgRating = user.moduleRatings.length
      ? user.moduleRatings.reduce((sum, row) => sum + row.rating, 0) / user.moduleRatings.length
      : 0;

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status,
      progressCount: user._count.moduleProgresses,
      ratingCount: user._count.moduleRatings,
      averageRating: Number(avgRating.toFixed(2)),
      createdAt: user.createdAt,
      completedModules: user.moduleProgresses.map((progress) => ({
        moduleId: progress.module.id,
        moduleTitle: progress.module.title,
        moduleTitleJa: progress.module.titleJa,
        completedAt: progress.completedAt,
      })),
      ratings: user.moduleRatings.map((ratingRow) => ({
        moduleId: ratingRow.module.id,
        moduleTitle: ratingRow.module.title,
        moduleTitleJa: ratingRow.module.titleJa,
        rating: ratingRow.rating,
        updatedAt: ratingRow.updatedAt,
      })),
    };
  });

  const safeModules = modules.map((module) => {
    const avgRating = module.userRatings.length
      ? module.userRatings.reduce((sum, row) => sum + row.rating, 0) / module.userRatings.length
      : 0;

    return {
      id: module.id,
      title: module.title,
      titleJa: module.titleJa,
      isPublished: module.isPublished,
      completedUsers: module._count.userProgresses,
      ratingUsers: module._count.userRatings,
      averageRating: Number(avgRating.toFixed(2)),
    };
  });

  return NextResponse.json({
    unlockedTopicCount: Number(setting?.value || "1") || 1,
    users: safeUsers,
    modules: safeModules,
  });
}
