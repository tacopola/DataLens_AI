"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, XCircle } from "lucide-react";
import { useSession } from "next-auth/react";

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const { update } = useSession();

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!email) {
      router.push("/login");
      return;
    }

    inputRefs.current[0]?.focus();
  }, [email, router]);

  const handleChange = (index: number, value: string) => {
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    //auto-submit when all 6 digits are entered
    if (index === 5 && value) {
      const fullOtp = newOtp.join("");
      if (fullOtp.length === 6) {
        handleVerify(fullOtp);
      }
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);

    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = pastedData.split("").concat(Array(6).fill("")).slice(0, 6);
    setOtp(newOtp);

    //auto-submit if 6 digits pasted
    if (pastedData.length === 6) {
      handleVerify(pastedData);
    } else {
      const nextIndex = pastedData.length;
      if (nextIndex < 6) {
        inputRefs.current[nextIndex]?.focus();
      }
    }
  };

  async function handleVerify(otpCode?: string) {
    const code = otpCode || otp.join("");

    if (!email || code.length !== 6) return;

    setIsLoading(true);
    setStatus("idle");
    setErrorMessage("");

    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: code }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setStatus("success");

        //update the session with new otpVerified status
        await update({ otpVerified: true });
        await new Promise((resolve) => setTimeout(resolve, 1000));

        router.push("/dashboard");
        router.refresh();
      } else {
        setStatus("error");
        setErrorMessage(data.message || "Invalid or expired OTP");
        setOtp(["", "", "", "", "", ""]);
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
      }
    } catch (err) {
      console.error("Verification error:", err);
      setStatus("error");
      setErrorMessage("An error occurred. Please try again.");
      setOtp(["", "", "", "", "", ""]);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResendOtp() {
    if (!email || isLoading) return;

    setIsLoading(true);
    setStatus("idle");
    setErrorMessage("");

    try {
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setOtp(["", "", "", "", "", ""]);
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
        setStatus("success");
        setTimeout(() => setStatus("idle"), 2000);
      } else {
        setStatus("error");
        setErrorMessage("Failed to resend OTP. Please try again.");
      }
    } catch (err) {
      console.error("Resend error:", err);
      setStatus("error");
      setErrorMessage("Failed to resend OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  if (!email) return null;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md border border-neutral-800 rounded-lg bg-neutral-950/60 backdrop-blur p-8 text-center">
        <h1 className="text-2xl font-bold mb-2">Verify your email</h1>
        <p className="text-sm text-neutral-400 mb-8">
          Enter the 6-digit code sent to <br />
          <b className="text-white">{email}</b>
        </p>

        <div className="space-y-6">
          <div className="flex justify-center gap-2" onPaste={handlePaste}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                disabled={isLoading}
                className="w-12 h-14 bg-[#0A0A0A] border border-neutral-800 rounded-lg text-center text-2xl font-bold focus:outline-none focus:border-neutral-500 focus:ring-2 focus:ring-neutral-500/20 transition disabled:opacity-50"
              />
            ))}
          </div>

          <button
            onClick={() => handleVerify()}
            disabled={isLoading || otp.join("").length !== 6}
            className="w-full px-4 py-3 bg-neutral-50 text-black hover:bg-white transition rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center gap-1">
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
            ) : (
              "Verify Code"
            )}
          </button>
        </div>

        {status === "success" && (
          <div className="mt-6 flex items-center justify-center gap-2 text-green-400 bg-green-950/30 border border-green-900/30 rounded-lg p-3">
            <CheckCircle className="w-5 h-5" />
            <span>Email Verified!</span>
          </div>
        )}

        {status === "error" && (
          <div className="mt-6 flex items-center justify-center gap-2 text-red-400 bg-red-950/30 border border-red-900/30 rounded-lg p-3">
            <XCircle className="w-5 h-5" />
            <span>{errorMessage || "Invalid or expired OTP"}</span>
          </div>
        )}

        <p className="mt-8 text-xs text-neutral-500">
          Didn&apos;t receive a code?{" "}
          <button
            onClick={handleResendOtp}
            disabled={isLoading}
            className="text-white hover:underline disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            Resend OTP
          </button>
        </p>

        <p className="mt-4 text-xs text-neutral-600">
          The code expires in 5 minutes
        </p>
      </div>
    </div>
  );
}
