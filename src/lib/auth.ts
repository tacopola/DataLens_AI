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
        });

        // New user send OTP
        if (!existingUser) {
          await createAndSendOtp(user.email);
          return true;
        }

        if (!existingUser.otpVerified) {
          await createAndSendOtp(user.email);
        }

        return true;
      } catch (error) {
        console.error("Sign in error:", error);
        return false;
      }
    },

    async jwt({ token, user, trigger, account }) {
      // On initial sign-in or when user object is present
      if (user?.email || account) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user?.email || (token.email as string) },
          select: { otpVerified: true },
        });

        token.otpVerified = dbUser?.otpVerified ?? false;
      }

      // On update trigger, refresh the otpVerified status
      if (trigger === "update" && token.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: token.email as string },
          select: { otpVerified: true },
        });
        token.otpVerified = dbUser?.otpVerified ?? false;
      }

      return token;
    },

    async session({ session, token }) {
      return {
        ...session,
        otpVerified: token.otpVerified as boolean,
      };
    },

    async redirect({ url, baseUrl }) {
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
