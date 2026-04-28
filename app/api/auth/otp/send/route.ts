import { NextRequest, NextResponse } from "next/server";
import { sendMsg91Otp } from "@/lib/auth";
import { rateLimiters } from "@/lib/redis";
import { phoneSchema } from "@/lib/validations";
import { getClientIP } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    
    // Rate limit OTP sending
    const { success: withinLimit } = await rateLimiters.otp.limit(ip);
    if (!withinLimit) {
      return NextResponse.json(
        { success: false, error: "Too many OTP requests. Try again in 10 minutes." },
        { status: 429 }
      );
    }

    const { phone } = await request.json();

    const parsed = phoneSchema.safeParse(phone);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Enter a valid 10-digit mobile number" },
        { status: 400 }
      );
    }

    const sent = await sendMsg91Otp(parsed.data);

    if (!sent) {
      return NextResponse.json(
        { success: false, error: "Failed to send OTP. Try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("OTP send error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
