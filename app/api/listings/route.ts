import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { searchSchema, createListingSchema } from "@/lib/validations";
import { getCached, setCache, invalidateCache } from "@/lib/redis";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { rateLimiters } from "@/lib/redis";
import { slugify } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const rawParams: Record<string, unknown> = {};
    searchParams.forEach((value, key) => {
      if (key === "page" || key === "limit" || key === "guests" || key === "bedrooms" || key === "minPrice" || key === "maxPrice") {
        rawParams[key] = Number(value);
      } else if (key === "instantBook" || key === "superhost") {
        rawParams[key] = value === "true";
      } else if (key === "amenities") {
        rawParams[key] = value.split(",");
      } else {
        rawParams[key] = value;
      }
    });

    const parsed = searchSchema.safeParse(rawParams);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid search parameters" },
        { status: 400 }
      );
    }

    const filters = parsed.data;

    // Check cache
    const cacheKey = `listings:${JSON.stringify(filters)}`;
    const cached = await getCached<{ listings: unknown[]; total: number }>(cacheKey).catch(() => null);
    if (cached) {
      return NextResponse.json({
        success: true,
        data: {
          ...cached,
          page: filters.page,
          totalPages: Math.ceil(cached.total / filters.limit),
        },
      });
    }

    // Build where clause
    const where: Prisma.ListingWhereInput = {
      status: "PUBLISHED",
    };

    if (filters.query) {
      where.OR = [
        { title: { contains: filters.query, mode: "insensitive" } },
        { description: { contains: filters.query, mode: "insensitive" } },
        { city: { contains: filters.query, mode: "insensitive" } },
        { state: { contains: filters.query, mode: "insensitive" } },
      ];
    }

    if (filters.category) where.category = filters.category as Prisma.EnumCategoryFilter;
    if (filters.city) where.city = { contains: filters.city, mode: "insensitive" };
    if (filters.state) where.state = { contains: filters.state, mode: "insensitive" };
    if (filters.propertyType) where.propertyType = filters.propertyType as Prisma.EnumPropertyTypeFilter;
    if (filters.instantBook) where.instantBook = true;
    if (filters.guests) where.maxGuests = { gte: filters.guests };
    if (filters.bedrooms) where.bedrooms = { gte: filters.bedrooms };
    if (filters.bathrooms) where.bathrooms = { gte: filters.bathrooms };

    if (filters.minPrice || filters.maxPrice) {
      where.pricePerNightInr = {};
      if (filters.minPrice) where.pricePerNightInr.gte = filters.minPrice * 100;
      if (filters.maxPrice) where.pricePerNightInr.lte = filters.maxPrice * 100;
    }

    if (filters.superhost) {
      where.host = {
        hostProfile: { superhost: true },
      };
    }

    // Date availability check
    if (filters.checkIn && filters.checkOut) {
      where.AND = [
        {
          bookings: {
            none: {
              status: { in: ["CONFIRMED", "CHECKED_IN"] },
              checkIn: { lt: new Date(filters.checkOut) },
              checkOut: { gt: new Date(filters.checkIn) },
            },
          },
        },
        {
          calendarBlocks: {
            none: {
              startDate: { lt: new Date(filters.checkOut) },
              endDate: { gt: new Date(filters.checkIn) },
            },
          },
        },
      ];
    }

    // Sort
    let orderBy: Prisma.ListingOrderByWithRelationInput = { createdAt: "desc" };
    switch (filters.sortBy) {
      case "price_asc":
        orderBy = { pricePerNightInr: "asc" };
        break;
      case "price_desc":
        orderBy = { pricePerNightInr: "desc" };
        break;
      case "rating":
        orderBy = { avgRating: "desc" };
        break;
    }

    const skip = (filters.page - 1) * filters.limit;

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        orderBy,
        skip,
        take: filters.limit,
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
      }),
      prisma.listing.count({ where }),
    ]);

    const result = { listings, total };

    // Cache for 2 minutes
    await setCache(cacheKey, result, 120).catch(() => {});

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        page: filters.page,
        totalPages: Math.ceil(total / filters.limit),
      },
    });
  } catch (error) {
    console.error("Listings GET error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ─── POST: Create Listing ───────────────────────────────

export async function POST(request: NextRequest) {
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
    const parsed = createListingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    // Ensure user has HOST role or promote them
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, hostProfile: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Auto-create host profile if needed
    if (!user.hostProfile) {
      await prisma.hostProfile.create({
        data: { userId: session.user.id },
      });
    }

    if (user.role === "GUEST") {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { role: "HOST" },
      });
    }

    // Generate unique slug
    let baseSlug = slugify(parsed.data.title);
    let slug = baseSlug;
    let counter = 0;
    while (await prisma.listing.findUnique({ where: { slug } })) {
      counter++;
      slug = `${baseSlug}-${counter}`;
    }

    const listing = await prisma.listing.create({
      data: {
        ...parsed.data,
        slug,
        hostId: session.user.id,
        status: "DRAFT",
        verificationStatus: "PENDING",
      },
      include: {
        images: true,
        host: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    // Invalidate listing caches
    await invalidateCache("listings:*").catch(() => {});

    return NextResponse.json(
      {
        success: true,
        data: listing,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Listing POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create listing" },
      { status: 500 }
    );
  }
}
