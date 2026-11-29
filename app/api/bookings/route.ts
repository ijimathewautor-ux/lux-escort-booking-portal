import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimited } from "@/lib/server";

const schema = z.object({
  fullName: z.string().trim().min(2).max(100), bookingCode: z.string().trim().min(2).max(64),
  deposit: z.coerce.number().positive().max(100000000), address: z.string().trim().min(2).max(240),
  duration: z.enum(["1 hour", "2 hours", "3 hours", "4 hours", "5 hours", "Custom"]),
  paymentMethod: z.enum(["Bank Transfer", "Other approved payment method"]),
  acceptedAge: z.literal(true), acceptedTerms: z.literal(true)
});
function makeRef() { return `AH-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`; }

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(`booking:${ip}`, 5, 60_000)) return NextResponse.json({ error: "Too many requests. Please wait a minute and try again." }, { status: 429 });
  try {
    const input = schema.parse(await request.json());
    const code = await prisma.bookingCode.findUnique({ where: { code: input.bookingCode.toUpperCase() } });
    if (!code?.active) return NextResponse.json({ error: "This booking code could not be verified. Please contact your manager." }, { status: 400 });
    const booking = await prisma.booking.create({ data: { reference: makeRef(), fullName: input.fullName, bookingCode: input.bookingCode.toUpperCase(), deposit: input.deposit, address: input.address, duration: input.duration, paymentMethod: input.paymentMethod } });
    const settings = await prisma.portalSettings.upsert({ where: { id: "portal" }, update: {}, create: { id: "portal" } });
    return NextResponse.json({ booking: { ...booking, deposit: booking.deposit.toString() }, settings }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Please complete all fields with valid information." }, { status: 400 });
    return NextResponse.json({ error: "We could not submit your request. Please try again later." }, { status: 500 });
  }
}
