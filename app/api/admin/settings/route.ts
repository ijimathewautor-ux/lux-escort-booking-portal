import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireManager } from "@/lib/server";
const schema = z.object({ managerEmail: z.string().email().or(z.literal("")), whatsappNumber: z.string().max(24), smsNumber: z.string().max(24), currency: z.string().length(3).transform(v => v.toUpperCase()) });
export async function GET() { const auth = await requireManager(); if (auth.response) return auth.response; const settings = await prisma.portalSettings.upsert({ where: { id: "portal" }, update: {}, create: { id: "portal" } }); return NextResponse.json({ settings }); }
export async function PUT(request: Request) { const auth = await requireManager(); if (auth.response) return auth.response; const parsed = schema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: "Please enter valid contact details and a 3-letter currency code." }, { status: 400 }); const settings = await prisma.portalSettings.upsert({ where: { id: "portal" }, update: parsed.data, create: { id: "portal", ...parsed.data } }); return NextResponse.json({ settings }); }
