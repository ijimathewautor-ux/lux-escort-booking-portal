import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireManager } from "@/lib/server";
const statusSchema = z.enum(["PENDING", "AWAITING_PAYMENT", "PAYMENT_VERIFIED", "CONFIRMED", "CANCELLED"]);
export async function GET(request: NextRequest) {
  const auth = await requireManager(); if (auth.response) return auth.response;
  const q = request.nextUrl.searchParams.get("q")?.trim() || "";
  const bookings = await prisma.booking.findMany({ where: q ? { OR: [{ fullName: { contains: q, mode: "insensitive" } }, { bookingCode: { contains: q, mode: "insensitive" } }, { reference: { contains: q, mode: "insensitive" } }] } : {}, orderBy: { createdAt: "desc" }, take: 200 });
  return NextResponse.json({ bookings: bookings.map(b => ({ ...b, deposit: b.deposit.toString() })) });
}
export async function PATCH(request: NextRequest) {
  const auth = await requireManager(); if (auth.response) return auth.response;
  const body = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string(), status: statusSchema }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  const booking = await prisma.booking.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status } });
  return NextResponse.json({ booking: { ...booking, deposit: booking.deposit.toString() } });
}
export async function DELETE(request: NextRequest) {
  const auth = await requireManager(); if (auth.response) return auth.response;
  const id = request.nextUrl.searchParams.get("id"); if (!id) return NextResponse.json({ error: "Missing booking id." }, { status: 400 });
  await prisma.booking.delete({ where: { id } }); return NextResponse.json({ ok: true });
}
