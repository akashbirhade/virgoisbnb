import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimiters } from "@/lib/redis";
import { updateHostProfileSchema } from "@/lib/validations";

// ─── GET: Host Profile ──────────────────────────────────

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const profile = await prisma.hostProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            aadhaarVerified: true,
            listings: {
              select: {
                id: true,
                title: true,
                status: true,
                verificationStatus: true,
                avgRating: true,
                bookingCount: true,
              },
            },
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, error: "Host profile not found. Create a listing first." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: profile });
  } catch (error) {
    console.error("Host profile GET error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ─── PUT: Update Host Profile ───────────────────────────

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
    const parsed = updateHostProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    // Find or create host profile
    let profile = await prisma.hostProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      profile = await prisma.hostProfile.create({
        data: { userId: session.user.id },
      });

      await prisma.user.update({
        where: { id: session.user.id },
        data: { role: "HOST" },
      });
    }

    const updated = await prisma.hostProfile.update({
      where: { userId: session.user.id },
      data: parsed.data,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Host profile update error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update host profile" },
      { status: 500 }
    );
  }
}
