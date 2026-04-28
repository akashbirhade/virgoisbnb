import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimiters } from "@/lib/redis";
import { aadhaarVerifySchema } from "@/lib/validations";
import {
  verifyAadhaarViaDigiLocker,
  maskAadhaar,
} from "@/lib/aadhaar";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Strict rate limit for Aadhaar verification
    const { success: withinLimit } = await rateLimiters.auth.limit(session.user.id);
    if (!withinLimit) {
      return NextResponse.json(
        { success: false, error: "Too many verification attempts. Try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = aadhaarVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    // Check if already verified
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { aadhaarVerified: true },
    });

    if (user?.aadhaarVerified) {
      return NextResponse.json(
        { success: false, error: "Aadhaar is already verified" },
        { status: 400 }
      );
    }

    // Check if Aadhaar is already used by another account
    const { aadhaarNumber } = parsed.data;
    const result = await verifyAadhaarViaDigiLocker(aadhaarNumber);

    if (!result.verified) {
      return NextResponse.json(
        { success: false, error: result.error ?? "Aadhaar verification failed" },
        { status: 400 }
      );
    }

    // Check for duplicate Aadhaar
    const existingUser = await prisma.user.findFirst({
      where: { aadhaarHash: result.hash },
      select: { id: true },
    });

    if (existingUser && existingUser.id !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "This Aadhaar is already linked to another account" },
        { status: 409 }
      );
    }

    // Update user with verification
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        aadhaarVerified: true,
        aadhaarHash: result.hash,
        aadhaarLastFour: result.lastFour,
        aadhaarVerifiedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        verified: true,
        maskedAadhaar: maskAadhaar(aadhaarNumber),
        method: result.method,
      },
    });
  } catch (error) {
    console.error("Aadhaar verification error:", error);
    return NextResponse.json(
      { success: false, error: "Verification failed. Please try again." },
      { status: 500 }
    );
  }
}
