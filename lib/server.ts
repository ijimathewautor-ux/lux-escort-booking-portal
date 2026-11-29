import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function requireManager() {
  const session = await getSession();
  if (!session?.email || session.email !== process.env.ADMIN_EMAIL) {
    return { response: NextResponse.json({ error: "Unauthorised" }, { status: 401 }), session: null };
  }
  return { response: null, session };
}

const attempts = new Map<string, { count: number; reset: number }>();
export function rateLimited(key: string, limit = 8, windowMs = 60_000) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.reset < now) { attempts.set(key, { count: 1, reset: now + windowMs }); return false; }
  current.count++;
  return current.count > limit;
}
