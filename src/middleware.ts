import { auth } from "@/lib/auth"; 
import { NextResponse } from "next/server";

export default auth((req) => {
  const { auth, nextUrl } = req;

  if (!auth && nextUrl.pathname.startsWith("/dashboard")) {
    const loginUrl = new URL("/login", nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
});


export const config = {
  matcher: ["/dashboard/:path*"], 
};
