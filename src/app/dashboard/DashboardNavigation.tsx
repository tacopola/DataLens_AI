"use client";
import { ChartBar, User } from "phosphor-react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";

export default function DashboardNav() {
  const { data: session, status } = useSession();
  const isLoading = status === "loading";

  return (
    <nav className="border-b border-neutral-800 bg-[#0A0A0A]">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <ChartBar className="w-6 h-6" weight="bold" />
            <Link href="/" className="text-xl font-semibold">
              DataLens Ai
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4">
            {isLoading ? (
              <div className="flex items-center gap-1 px-4 py-2">
                <span
                  className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                ></span>
                <span
                  className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                ></span>
                <span
                  className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                ></span>
              </div>
            ) : session ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-neutral-400 hover:text-white transition"
                >
                  {session.user?.image ? (
                    <Image
                      src={session.user.image}
                      alt={session.user.name || "Profile picture"}
                      width={24}
                      height={24}
                      className="rounded-full border border-neutral-800"
                    />
                  ) : (
                    <User className="w-6 h-6" weight="bold" />
                  )}
                  <span>{session.user?.name || "Profile"}</span>
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="px-3 py-1.5 border border-neutral-800 hover:border-neutral-600 transition rounded text-sm"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm text-neutral-400 hover:text-white transition"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 text-sm bg-neutral-50 text-black hover:bg-white transition rounded"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
