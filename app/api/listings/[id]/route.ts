import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCached, setCache, invalidateCache } from "@/lib/redis";
import { auth } from "@/lib/auth";
import { updateListingSchema } from "@/lib/validations";
import { rateLimiters } from "@/lib/redis";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Check cache
    const cacheKey = `listing:${id}`;
    const cached = await getCached(cacheKey).catch(() => null);
    if (cached) {
      return NextResponse.json({ success: true, data: cached });
    }

    const listing = await prisma.listing.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
        status: "PUBLISHED",
      },
      include: {
        images: { orderBy: { order: "asc" } },
        host: {
          select: {
            id: true,
            name: true,
            image: true,
            bio: true,
            createdAt: true,
            hostProfile: true,
          },
        },
        reviews: {
          include: {
            author: {
              select: { id: true, name: true, image: true },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        _count: {
          select: { reviews: true, bookings: true },
        },
      },
    });

    if (!listing) {
      return NextResponse.json(
        { success: false, error: "Listing not found" },
        { status: 404 }
      );
    }

    // Increment view count (fire-and-forget)
    prisma.listing
      .update({
        where: { id: listing.id },
        data: { viewCount: { increment: 1 } },
      })
      .catch(() => {});

    // Cache for 5 minutes
    await setCache(cacheKey, listing, 300).catch(() => {});

    return NextResponse.json({ success: true, data: listing });
  } catch (error) {
    console.error("Listing GET error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ─── PUT: Update Listing ────────────────────────────────

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const listing = await prisma.listing.findUnique({
      where: { id: params.id },
      select: { hostId: true },
    });

    if (!listing) {
      return NextResponse.json(
        { success: false, error: "Listing not found" },
        { status: 404 }
      );
    }

    if (listing.hostId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "You can only edit your own listings" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = updateListingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const updated = await prisma.listing.update({
      where: { id: params.id },
      data: parsed.data,
      include: {
        images: { orderBy: { order: "asc" } },
        host: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    // Invalidate caches
    await invalidateCache(`listing:${params.id}`).catch(() => {});
    await invalidateCache("listings:*").catch(() => {});

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Listing PUT error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update listing" },
      { status: 500 }
    );
  }
}

// ─── DELETE: Delete Listing ─────────────────────────────

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const listing = await prisma.listing.findUnique({
      where: { id: params.id },
      select: {
        hostId: true,
        bookings: {
          where: { status: { in: ["CONFIRMED", "CHECKED_IN", "PENDING"] } },
          select: { id: true },
          take: 1,
        },
      },
    });

    if (!listing) {
      return NextResponse.json(
        { success: false, error: "Listing not found" },
        { status: 404 }
      );
    }

    if (listing.hostId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "You can only delete your own listings" },
        { status: 403 }
      );
    }

    if (listing.bookings.length > 0) {
      return NextResponse.json(
        { success: false, error: "Cannot delete listing with active bookings. Cancel them first." },
        { status: 400 }
      );
    }

    await prisma.listing.delete({ where: { id: params.id } });

    // Invalidate caches
    await invalidateCache(`listing:${params.id}`).catch(() => {});
    await invalidateCache("listings:*").catch(() => {});

    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error) {
    console.error("Listing DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete listing" },
      { status: 500 }
    );
  }
}
