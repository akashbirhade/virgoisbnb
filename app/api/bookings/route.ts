import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createBookingSchema } from "@/lib/validations";
import { calculatePriceBreakdown, generateInvoiceNumber } from "@/lib/razorpay";
import { calculateNights } from "@/lib/utils";
import { rateLimiters } from "@/lib/redis";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: Record<string, unknown> = { guestId: session.user.id };
    if (status) where.status = status;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        listing: {
          include: {
            images: { take: 1, orderBy: { order: "asc" } },
            host: { select: { id: true, name: true, image: true } },
          },
        },
        review: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: bookings });
  } catch (error) {
    console.error("Bookings GET error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Rate limit
    const { success: withinLimit } = await rateLimiters.api.limit(session.user.id);
    if (!withinLimit) {
      return NextResponse.json(
        { success: false, error: "Too many requests" },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { listingId, checkIn, checkOut, guests, specialRequests } = parsed.data;

    // Get listing
    const listing = await prisma.listing.findUnique({
      where: { id: listingId, status: "PUBLISHED" },
    });

    if (!listing) {
      return NextResponse.json(
        { success: false, error: "Listing not found" },
        { status: 404 }
      );
    }

    // Can't book own listing
    if (listing.hostId === session.user.id) {
      return NextResponse.json(
        { success: false, error: "You cannot book your own listing" },
        { status: 400 }
      );
    }

    // Check guest limit
    if (guests > listing.maxGuests) {
      return NextResponse.json(
        { success: false, error: `Maximum ${listing.maxGuests} guests allowed` },
        { status: 400 }
      );
    }

    // Check availability (bookings + calendar blocks)
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (checkInDate < new Date()) {
      return NextResponse.json(
        { success: false, error: "Check-in date cannot be in the past" },
        { status: 400 }
      );
    }

    const [conflictingBooking, conflictingBlock] = await Promise.all([
      prisma.booking.findFirst({
        where: {
          listingId,
          status: { in: ["CONFIRMED", "CHECKED_IN", "PENDING"] },
          checkIn: { lt: checkOutDate },
          checkOut: { gt: checkInDate },
        },
      }),
      prisma.calendarBlock.findFirst({
        where: {
          listingId,
          startDate: { lt: checkOutDate },
          endDate: { gt: checkInDate },
        },
      }),
    ]);

    if (conflictingBooking || conflictingBlock) {
      return NextResponse.json(
        { success: false, error: "Selected dates are not available" },
        { status: 409 }
      );
    }

    // Calculate full price breakdown (all in paise)
    const nights = calculateNights(checkInDate, checkOutDate);
    const breakdown = calculatePriceBreakdown({
      nightlyRatePaise: listing.pricePerNightInr,
      nights,
      guests,
      baseGuestCount: listing.baseGuestCount,
      extraGuestFeePaise: listing.extraGuestFeeInr,
      cleaningFeePaise: listing.cleaningFeeInr,
      securityDepositPaise: listing.securityDepositInr,
      weeklyDiscountPct: listing.weeklyDiscountPct,
      monthlyDiscountPct: listing.monthlyDiscountPct,
    });

    const invoiceNumber = generateInvoiceNumber();

    // Create booking — payment order is created separately via /api/payments/create-order
    const booking = await prisma.booking.create({
      data: {
        listingId,
        guestId: session.user.id,
        status: listing.instantBook ? "CONFIRMED" : "PENDING",
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests,
        nights,
        nightlyRateInr: breakdown.nightlyRatePaise,
        subtotalInr: breakdown.discountedSubtotalPaise,
        cleaningFeeInr: breakdown.cleaningFeePaise,
        securityDepositInr: breakdown.securityDepositPaise,
        serviceFeeInr: breakdown.platformFeePaise,
        gstAmountInr: breakdown.totalGSTPaise,
        totalInr: breakdown.totalPaise,
        hostPayoutInr: breakdown.hostPayoutPaise,
        discountInr: breakdown.discountPaise,
        invoiceNumber,
        specialRequests,
        paymentStatus: "PENDING",
      },
      include: {
        listing: {
          include: {
            images: { where: { isCover: true }, take: 1 },
            host: { select: { id: true, name: true, image: true } },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        booking,
        breakdown: {
          nightlyRate: breakdown.nightlyRatePaise / 100,
          nights: breakdown.nights,
          accommodationSubtotal: breakdown.accommodationSubtotalPaise / 100,
          discount: breakdown.discountPaise / 100,
          discountLabel: breakdown.discountLabel,
          extraGuestFee: breakdown.extraGuestFeePaise / 100,
          cleaningFee: breakdown.cleaningFeePaise / 100,
          securityDeposit: breakdown.securityDepositPaise / 100,
          platformFee: breakdown.platformFeePaise / 100,
          gst: breakdown.totalGSTPaise / 100,
          total: breakdown.totalPaise / 100,
        },
      },
    });
  } catch (error) {
    console.error("Booking POST error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
