import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimiters } from "@/lib/redis";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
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

    const { listingId } = await request.json();

    if (!listingId || typeof listingId !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid listing ID" },
        { status: 400 }
      );
    }

    // Check if already wishlisted
    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_listingId: {
          userId: session.user.id,
          listingId,
        },
      },
    });

    if (existing) {
      await prisma.wishlist.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({
        success: true,
        data: { favorited: false },
        message: "Removed from favorites",
      });
    }

    await prisma.wishlist.create({
      data: {
        userId: session.user.id,
        listingId,
      },
    });

    return NextResponse.json({
      success: true,
      data: { favorited: true },
      message: "Added to favorites",
    });
  } catch (error) {
    console.error("Favorites POST error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const favorites = await prisma.wishlist.findMany({
      where: { userId: session.user.id },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            slug: true,
            city: true,
            state: true,
            pricePerNightInr: true,
            avgRating: true,
            reviewCount: true,
            instantBook: true,
            category: true,
            propertyType: true,
            maxGuests: true,
            bedrooms: true,
            beds: true,
            bathrooms: true,
            images: {
              select: { url: true, cloudinaryId: true },
              orderBy: { order: "asc" },
              take: 5,
            },
            host: {
              select: {
                id: true,
                name: true,
                image: true,
                hostProfile: { select: { superhost: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: favorites.map((f) => ({ ...f.listing, isFavorited: true })),
    });
  } catch (error) {
    console.error("Favorites GET error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
