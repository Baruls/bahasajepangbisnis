import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "pbj_token";
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-pbj";

export type SessionPayload = {
  userId: string;
  email: string;
  username: string;
  role: "USER" | "ADMIN";
};

export function signSession(payload: SessionPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifySession(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  return verifySession(token);
}

export async function getCurrentUser() {
  const payload = await getSessionPayload();
  if (!payload) {
    return null;
  }
  return prisma.user.findUnique({
    where: { id: payload.userId },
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
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "UNAUTHORIZED" as const, user: null };
  }

  if (user.status !== "ACTIVE") {
    return { error: "FORBIDDEN" as const, user: null };
  }

  return { error: null, user };
}

export async function requireAdmin() {
  const result = await requireUser();
  if (result.error || !result.user) {
    return { error: "UNAUTHORIZED" as const, user: null };
  }

  if (result.user.role !== "ADMIN") {
    return { error: "FORBIDDEN" as const, user: null };
  }

  return { error: null, user: result.user };
}

export const authCookieName = COOKIE_NAME;
