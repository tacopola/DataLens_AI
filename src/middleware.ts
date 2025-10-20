import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth(async (req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // Protect dashboard routes
  if (pathname.startsWith("/dashboard")) {
    // not logged in
    if (!session) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Cast session to include otpVerified
    const sessionWithOtp = session as typeof session & {
      otpVerified?: boolean;
    };

    // Logged in but OTP not verified
    if (!sessionWithOtp.otpVerified && session.user?.email) {
      return NextResponse.redirect(
        new URL(
          `/verify-otp?email=${encodeURIComponent(session.user.email)}`,
          req.url
        )
      );
    }
  }

  if (pathname === "/verify-otp") {
    if (!session) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/verify-otp"],
};
