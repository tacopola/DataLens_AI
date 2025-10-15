import { ArrowRight, Github, Mail } from "lucide-react";
import Link from "next/link";
import { signIn } from "@/lib/auth";

export default function Login() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white relative overflow-hidden flex items-center justify-center p-6">
      {/* Geometric Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
            backgroundSize: "100px 100px",
          }}
        ></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 border border-neutral-800 rounded-full opacity-20"></div>
        <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] border border-neutral-800 rotate-45 opacity-20"></div>
        <div className="absolute top-1/2 right-1/3 w-64 h-64 border border-neutral-800 rounded-full opacity-10"></div>
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-sm">
        <div className="border border-neutral-800 rounded-lg bg-neutral-950/50 backdrop-blur p-6">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold mb-1">Welcome back</h1>
            <p className="text-sm text-neutral-400">
              Sign in to your account to continue
            </p>
          </div>

          {/* Social Login */}
          <div className="space-y-2 mb-5">
            <form
              action={async () => {
                "use server";
                await signIn("github", { redirectTo: "/dashboard" });
              }}
            >
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-neutral-800 hover:border-neutral-600 transition rounded text-sm font-medium"
              >
                <Github className="w-4 h-4" />
                Continue with GitHub
              </button>
            </form>

            <form
              action={async () => {
                "use server";
                await signIn("google", { redirectTo: "/dashboard" });
              }}
            >
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-neutral-800 hover:border-neutral-600 transition rounded text-sm font-medium"
              >
                <Mail className="w-4 h-4" />
                Continue with Google
              </button>
            </form>
          </div>

          {/* Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-800"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-neutral-950 text-neutral-500">
                Or continue with email
              </span>
            </div>
          </div>

          {/* Input Fields */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium mb-1.5"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-neutral-800 rounded focus:outline-none focus:border-neutral-600 transition text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-medium">
                  Password
                </label>
                <a
                  href="#"
                  className="text-xs text-neutral-400 hover:text-white transition"
                >
                  Forgot password?
                </a>
              </div>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-neutral-800 rounded focus:outline-none focus:border-neutral-600 transition text-sm"
              />
            </div>

            <button className="w-full px-4 py-2.5 bg-neutral-50 text-black hover:bg-white transition rounded font-medium flex items-center justify-center gap-2 text-sm">
              Sign in
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Footer */}
          <div className="mt-5 pt-5 border-t border-neutral-800 text-center">
            <p className="text-xs text-neutral-500">
              By signing in, you agree to our{" "}
              <a href="#" className="text-white hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-white hover:underline">
                Privacy Policy
              </a>
            </p>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-4 text-center">
          <p className="text-xs text-neutral-500">
            New to DataInsight?{" "}
            <Link
              href="/register"
              className="text-white hover:underline font-medium"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
