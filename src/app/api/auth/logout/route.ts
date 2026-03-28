import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authCookieName } from "@/lib/auth";

export async function POST() {
  const store = await cookies();
  store.delete(authCookieName);
  return NextResponse.json({ message: "Logout berhasil" });
}
