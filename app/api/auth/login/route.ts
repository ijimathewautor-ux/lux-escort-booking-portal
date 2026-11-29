import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { makeSession, sessionCookieName } from "@/lib/auth";
import { rateLimited } from "@/lib/server";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(`login:${ip}`, 5, 15 * 60_000)) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const { email, password } = await request.json().catch(() => ({}));
  const expectedEmail = process.env.ADMIN_EMAIL || "";
  const expectedPassword = process.env.ADMIN_PASSWORD || "";
  const emailOk = typeof email === "string" && email.toLowerCase() === expectedEmail.toLowerCase();
  const passOk = typeof password === "string" && (expectedPassword.startsWith("$2") ? await bcrypt.compare(password, expectedPassword) : (() => { const a=Buffer.from(password); const b=Buffer.from(expectedPassword); return a.length===b.length && timingSafeEqual(a,b); })());
  if (!expectedEmail || !expectedPassword || !emailOk || !passOk) return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  const token = await makeSession(expectedEmail);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 8 * 60 * 60 });
  return response;
}
