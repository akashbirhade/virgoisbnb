import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, error: "Missing payment details" },
        { status: 400 }
      );
    }

    // Verify signature
    const isValid = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    // Update booking with payment details
    const booking = await prisma.booking.update({
      where: { razorpayOrderId: razorpay_order_id },
      data: {
        paymentStatus: "CAPTURED",
        razorpayPaymentId: razorpay_payment_id,
        status: "CONFIRMED",
      },
      include: {
        listing: { select: { title: true, hostId: true } },
      },
    });

    // Send notification to host
    await prisma.notification.create({
      data: {
        userId: booking.listing.hostId,
        title: "New Booking!",
        body: `You have a new booking for ${booking.listing.title}`,
        link: `/dashboard/host/bookings/${booking.id}`,
      },
    });

    return NextResponse.json({
      success: true,
      data: { bookingId: booking.id },
      message: "Payment verified and booking confirmed",
    });
  } catch (error) {
    console.error("Payment verify error:", error);
    return NextResponse.json(
      { success: false, error: "Payment verification failed" },
      { status: 500 }
    );
  }
}
