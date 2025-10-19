import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { message: "OTP must be 6 digits" },
        { status: 400 }
      );
    }

    const record = await prisma.otp.findUnique({
      where: { email },
    });

    if (!record) {
      return NextResponse.json(
        { message: "No OTP found for this email" },
        { status: 400 }
      );
    }

    if (record.code !== otp) {
      return NextResponse.json({ message: "Invalid OTP" }, { status: 400 });
    }

    if (record.expiresAt < new Date()) {
      return NextResponse.json({ message: "OTP has expired" }, { status: 400 });
    }

    // Mark user as verified
    await prisma.user.update({
      where: { email },
      data: { otpVerified: true },
    });

    await prisma.otp.delete({ where: { email } });

    const cookieStore = await cookies();
    cookieStore.set("otp-verified", "true", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60, 
    });

    return NextResponse.json({
      message: "OTP verified successfully",
      success: true,
    });
  } catch (err) {
    console.error("OTP verification error:", err);
    return NextResponse.json(
      { message: "Server error occurred" },
      { status: 500 }
    );
  }
}
