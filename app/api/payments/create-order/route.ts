import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRazorpayOrder } from "@/lib/razorpay";
import { rateLimiters } from "@/lib/redis";
import { createBookingUPILinks } from "@/lib/upi";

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

    const { bookingId } = await request.json();

    if (!bookingId || typeof bookingId !== "string") {
      return NextResponse.json(
        { success: false, error: "Booking ID is required" },
        { status: 400 }
      );
    }

    // Fetch booking — must belong to this user and be unpaid
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        listing: { select: { title: true, hostId: true } },
        guest: { select: { name: true, email: true, phone: true } },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, error: "Booking not found" },
        { status: 404 }
      );
    }

    if (booking.guestId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 403 }
      );
    }

    if (booking.paymentStatus === "CAPTURED") {
      return NextResponse.json(
        { success: false, error: "Payment already completed" },
        { status: 400 }
      );
    }

    // If there's already a Razorpay order, return it (idempotent)
    if (booking.razorpayOrderId) {
      const upiLinks = createBookingUPILinks({
        orderId: booking.razorpayOrderId,
        amount: booking.totalInr,
        listingTitle: booking.listing.title,
        bookingId: booking.id,
      });

      return NextResponse.json({
        success: true,
        data: {
          razorpayOrderId: booking.razorpayOrderId,
          razorpayKeyId: process.env.RAZORPAY_KEY_ID,
          amount: booking.totalInr,
          currency: "INR",
          bookingId: booking.id,
          prefill: {
            name: booking.guest.name || "",
            email: booking.guest.email || "",
            contact: booking.guest.phone || "",
          },
          notes: {
            bookingId: booking.id,
            listingTitle: booking.listing.title,
            invoiceNumber: booking.invoiceNumber || "",
          },
          upiLinks,
        },
      });
    }

    // Create Razorpay order
    const receipt = `SD-${booking.id.slice(-8).toUpperCase()}`;
    const razorpayOrder = await createRazorpayOrder({
      amountPaise: booking.totalInr,
      receipt,
      notes: {
        bookingId: booking.id,
        listingId: booking.listingId,
        guestId: session.user.id,
        invoiceNumber: booking.invoiceNumber || "",
      },
    });

    // Update booking with order ID
    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        razorpayOrderId: razorpayOrder.id,
        paymentStatus: "AUTHORIZED",
      },
    });

    // Generate UPI deep links for the new order
    const upiLinks = createBookingUPILinks({
      orderId: razorpayOrder.id,
      amount: booking.totalInr,
      listingTitle: booking.listing.title,
      bookingId: booking.id,
    });

    return NextResponse.json({
      success: true,
      data: {
        razorpayOrderId: razorpayOrder.id,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID,
        amount: booking.totalInr,
        currency: "INR",
        bookingId: booking.id,
        prefill: {
          name: booking.guest.name || "",
          email: booking.guest.email || "",
          contact: booking.guest.phone || "",
        },
        notes: {
          bookingId: booking.id,
          listingTitle: booking.listing.title,
          invoiceNumber: booking.invoiceNumber || "",
        },
        upiLinks,
      },
    });
  } catch (error) {
    console.error("Create Razorpay order error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create payment order" },
      { status: 500 }
    );
  }
}
