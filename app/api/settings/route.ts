import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() { const s = await prisma.portalSettings.findUnique({ where: { id: "portal" } }); return NextResponse.json({ managerEmail: s?.managerEmail || "", whatsappNumber: s?.whatsappNumber || "", smsNumber: s?.smsNumber || "", currency: s?.currency || process.env.NEXT_PUBLIC_CURRENCY || "NGN" }); }
