import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { createAndSendOtp } from "@/lib/otp";

export const runtime = "nodejs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
  ],

  pages: {
    signIn: "/login",
    error: "/auth/error",
  },

  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;

      try {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email },
          select: { id: true, otpVerified: true },
        });

        if (!existingUser || !existingUser.otpVerified) {
          await createAndSendOtp(user.email);
        }

        return true;
      } catch (error) {
        console.error("Sign in error:", error);
        return false;
      }
    },

    async jwt({ token, user, trigger, session }) {
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
          select: { id: true, otpVerified: true },
        });

        token.id = dbUser?.id;
        token.otpVerified = dbUser?.otpVerified ?? false;
      }

      // Handle manual session updates (after OTP verification)
      if (trigger === "update") {
        if (session?.otpVerified !== undefined) {
          token.otpVerified = session.otpVerified;
        } else if (token.email) {
          const dbUser = await prisma.user.findUnique({
            where: { email: token.email as string },
            select: { otpVerified: true },
          });
          token.otpVerified = dbUser?.otpVerified ?? false;
        }
      }

      return token;
    },

    async session({ session, token }) {
      return {
        ...session,
        user: {
          ...session.user,
          id: token.id as string,
        },
        otpVerified: token.otpVerified as boolean,
      };
    },

    async redirect({ url, baseUrl }) {
      const urlObj = new URL(url.startsWith("/") ? `${baseUrl}${url}` : url);

      if (urlObj.pathname.startsWith("/dashboard")) {
        return urlObj.toString();
      }

      if (urlObj.pathname === "/verify-otp") {
        return urlObj.toString();
      }

      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (url.startsWith(baseUrl)) return url;
      return baseUrl;
    },
  },

  events: {
    async createUser({ user }) {
      if (user.email) {
        await prisma.user.update({
          where: { email: user.email },
          data: { otpVerified: false },
        });
      }
    },
  },
});
