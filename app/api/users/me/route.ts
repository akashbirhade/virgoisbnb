import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimiters } from "@/lib/redis";
import { updateProfileSchema } from "@/lib/validations";

// ─── GET: Current User Profile ──────────────────────────

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        image: true,
        bio: true,
        role: true,
        preferredLanguage: true,
        aadhaarVerified: true,
        aadhaarLastFour: true,
        aadhaarVerifiedAt: true,
        whatsappPhone: true,
        whatsappOptIn: true,
        createdAt: true,
        hostProfile: {
          select: {
            displayName: true,
            gstNumber: true,
            gstVerified: true,
            panNumber: true,
            payoutMethod: true,
            upiId: true,
            bankName: true,
            bankAccountName: true,
            bankIfsc: true,
            superhost: true,
            responseRate: true,
            acceptanceRate: true,
            totalEarningsInr: true,
            languages: true,
            businessName: true,
            businessState: true,
          },
        },
        _count: {
          select: {
            listings: true,
            bookings: true,
            reviewsWritten: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("User profile GET error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ─── PUT: Update Profile ────────────────────────────────

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { success: withinLimit } = await rateLimiters.api.limit(session.user.id);
    if (!withinLimit) {
      return NextResponse.json(
        { success: false, error: "Too many requests" },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    // Check phone uniqueness if changing
    if (parsed.data.phone) {
      const existing = await prisma.user.findFirst({
        where: {
          phone: parsed.data.phone,
          id: { not: session.user.id },
        },
      });
      if (existing) {
        return NextResponse.json(
          { success: false, error: "This phone number is already in use" },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: parsed.data,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        image: true,
        bio: true,
        preferredLanguage: true,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
