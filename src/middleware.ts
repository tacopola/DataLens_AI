import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth(async (req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // Protect dashboard routes
  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Check for temporary verification cookie first
    const otpVerifiedCookie = req.cookies.get("otp-verified");

    if (!otpVerifiedCookie) {
      // Check session otpVerified status
      const sessionWithOtp = session as typeof session & {
        otpVerified?: boolean;
      };

      if (!sessionWithOtp.otpVerified && session.user?.email) {
        return NextResponse.redirect(
          new URL(
            `/verify-otp?email=${encodeURIComponent(session.user.email)}`,
            req.url
          )
        );
      }
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
