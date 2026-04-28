"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Phone, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FcGoogle } from "react-icons/fc";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [method, setMethod] = useState<"phone" | "choice">("choice");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSendOtp = async () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();

      if (data.success) {
        setOtpSent(true);
      } else {
        setError(data.error || "Failed to send OTP");
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await signIn("phone-otp", {
        phone,
        otp,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid OTP. Please try again.");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Verification failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="rounded-2xl border bg-card p-8 shadow-lg">
          <div className="mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2 mb-6">
              <div className="h-10 w-10 rounded-xl bg-brand-600 flex items-center justify-center">
                <span className="text-white font-bold text-xl">S</span>
              </div>
            </Link>
            <h1 className="text-2xl font-bold">Welcome to StayDesi</h1>
            <p className="text-muted-foreground mt-1">
              Log in or sign up to continue
            </p>
          </div>

          {method === "choice" && (
            <div className="space-y-3">
              <Button
                variant="outline"
                size="lg"
                className="w-full gap-3 rounded-xl"
                onClick={() => signIn("google", { callbackUrl: "/" })}
              >
                <FcGoogle className="h-5 w-5" />
                Continue with Google
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="w-full gap-3 rounded-xl"
                onClick={() => setMethod("phone")}
              >
                <Phone className="h-5 w-5" />
                Continue with Phone
              </Button>
            </div>
          )}

          {method === "phone" && (
            <div className="space-y-4">
              <button
                onClick={() => {
                  setMethod("choice");
                  setOtpSent(false);
                  setError("");
                }}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {!otpSent ? (
                <>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      Mobile Number
                    </label>
                    <div className="flex gap-2">
                      <div className="flex items-center rounded-lg border bg-muted px-3 text-sm">
                        +91
                      </div>
                      <Input
                        type="tel"
                        placeholder="Enter 10-digit number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        maxLength={10}
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleSendOtp}
                    loading={loading}
                    size="lg"
                    className="w-full rounded-xl"
                  >
                    Send OTP
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    OTP sent to +91 {phone}
                  </p>
                  <Input
                    type="text"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    maxLength={6}
                    className="text-center text-lg tracking-widest"
                  />
                  <Button
                    onClick={handleVerifyOtp}
                    loading={loading}
                    size="lg"
                    className="w-full rounded-xl"
                  >
                    Verify & Login
                  </Button>
                  <button
                    onClick={handleSendOtp}
                    className="w-full text-sm text-brand-600 hover:underline"
                    disabled={loading}
                  >
                    Resend OTP
                  </button>
                </>
              )}
            </div>
          )}

          {error && (
            <p className="mt-4 text-sm text-destructive text-center">{error}</p>
          )}

          <p className="mt-6 text-center text-xs text-muted-foreground">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
