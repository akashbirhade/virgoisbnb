import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateRefund, initiateRefund } from "@/lib/razorpay";
import { rateLimiters } from "@/lib/redis";
import { cancelBookingSchema } from "@/lib/validations";

export async function POST(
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

    const body = await request.json();
    const parsed = cancelBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }
    const { reason } = parsed.data;

    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        listing: { select: { title: true, hostId: true } },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, error: "Booking not found" },
        { status: 404 }
      );
    }

    // Only the guest or host can cancel
    const isGuest = booking.guestId === session.user.id;
    const isHost = booking.listing.hostId === session.user.id;
    if (!isGuest && !isHost) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Can only cancel active bookings
    if (!["CONFIRMED", "PENDING"].includes(booking.status)) {
      return NextResponse.json(
        { success: false, error: `Cannot cancel a booking with status: ${booking.status}` },
        { status: 400 }
      );
    }

    // Calculate refund
    const refundResult = calculateRefund(
      booking.checkIn,
      booking.totalInr,
      booking.securityDepositInr
    );

    // If host cancels, always give full refund
    const actualRefundPaise = isHost
      ? booking.totalInr
      : refundResult.refundPaise;

    // Initiate Razorpay refund if payment was captured
    let razorpayRefund = null;
    if (booking.paymentStatus === "CAPTURED" && booking.razorpayPaymentId && actualRefundPaise > 0) {
      razorpayRefund = await initiateRefund(
        booking.razorpayPaymentId,
        actualRefundPaise
      );
    }

    // Update booking
    const cancelledBooking = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancelReason: reason || (isHost ? "Cancelled by host" : "Cancelled by guest"),
        refundAmountInr: actualRefundPaise,
        paymentStatus:
          actualRefundPaise === booking.totalInr
            ? "REFUNDED"
            : actualRefundPaise > 0
            ? "PARTIALLY_REFUNDED"
            : booking.paymentStatus,
      },
    });

    // Notify the other party
    const notifyUserId = isGuest
      ? booking.listing.hostId
      : booking.guestId;

    await prisma.notification.create({
      data: {
        userId: notifyUserId,
        title: isGuest ? "Booking cancelled by guest" : "Booking cancelled by host",
        body: isGuest
          ? `A guest cancelled their booking for "${booking.listing.title}".`
          : `The host cancelled your booking for "${booking.listing.title}". A refund of ₹${actualRefundPaise / 100} has been initiated.`,
        link: isGuest
          ? `/dashboard/host/bookings/${booking.id}`
          : `/dashboard/guest/bookings/${booking.id}`,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        booking: cancelledBooking,
        refund: {
          eligible: refundResult.eligible,
          amountRupees: actualRefundPaise / 100,
          percent: isHost ? 100 : refundResult.refundPercent,
          reason: isHost
            ? "Full refund — cancelled by host."
            : refundResult.reason,
          razorpayRefundId: razorpayRefund?.id || null,
        },
      },
    });
  } catch (error) {
    console.error("Cancellation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to cancel booking" },
      { status: 500 }
    );
  }
}
