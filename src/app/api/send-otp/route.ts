export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { createAndSendOtp } from "@/lib/otp";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email)
      return NextResponse.json({ message: "Email required" }, { status: 400 });

    const existingUser = await prisma.user.findUnique({ where: { email } });
    
    if (existingUser)
      return NextResponse.json({ message: "User already exists" }, { status: 400 });

    await createAndSendOtp(email);

    return NextResponse.json({ message: "OTP sent successfully" });
  } catch (err) {
    console.error("Error sending OTP:", err);
    return NextResponse.json({ message: "Error sending OTP" }, { status: 500 });
  }
}
