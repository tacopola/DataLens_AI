import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();

    //validate input
    if (!email || !otp) {
      return NextResponse.json(
        { message: "Email and OTP are required" },
        { status: 400 }
      );
    }

    //check if otp is 6 digits
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { message: "OTP must be 6 digits" },
        { status: 400 }
      );
    }

    //find OTP record
    const record = await prisma.otp.findUnique({
      where: { email },
    });

    if (!record) {
      return NextResponse.json(
        { message: "No OTP found for this email" },
        { status: 400 }
      );
    }

    //check if OTP is expired
    if (record.expiresAt < new Date()) {
      await prisma.otp.delete({ where: { email } });
      return NextResponse.json(
        { message: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    //verify OTP code
    if (record.code !== otp) {
      return NextResponse.json(
        { message: "Invalid OTP code" },
        { status: 400 }
      );
    }

    //update user verification status
    await prisma.user.update({
      where: { email },
      data: { otpVerified: true },
    });

    // Delete used OTP
    await prisma.otp.delete({ where: { email } });

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (err) {
    console.error("OTP verification error:", err);
    return NextResponse.json(
      { message: "An error occurred during verification" },
      { status: 500 }
    );
  }
}
