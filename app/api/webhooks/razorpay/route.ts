import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { prisma } from "@/lib/prisma";
import type { PaymentMethod } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    const isValid = verifyWebhookSignature(body, signature);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);

    switch (event.event) {
      case "payment.captured": {
        const paymentId = event.payload.payment.entity.id;
        const orderId = event.payload.payment.entity.order_id;
        const method = event.payload.payment.entity.method;

        const booking = await prisma.booking.update({
          where: { razorpayOrderId: orderId },
          data: {
            paymentStatus: "CAPTURED",
            razorpayPaymentId: paymentId,
            paymentMethod: mapPaymentMethod(method),
            status: "CONFIRMED",
          },
          include: {
            listing: {
              select: { title: true, hostId: true, city: true, state: true },
            },
            guest: { select: { name: true } },
          },
        });

        // Notify the host
        await prisma.notification.create({
          data: {
            userId: booking.listing.hostId,
            title: "New booking confirmed! 🎉",
            body: `${booking.guest.name} booked "${booking.listing.title}" for ${booking.nights} night${booking.nights > 1 ? "s" : ""} (₹${booking.totalInr / 100}). Check-in: ${booking.checkIn.toLocaleDateString("en-IN")}.`,
            link: `/dashboard/host/bookings/${booking.id}`,
          },
        });

        // Notify the guest
        await prisma.notification.create({
          data: {
            userId: booking.guestId,
            title: "Booking confirmed!",
            body: `Your stay at "${booking.listing.title}" in ${booking.listing.city} is confirmed. Invoice: ${booking.invoiceNumber}.`,
            link: `/dashboard/guest/bookings/${booking.id}`,
          },
        });

        // Increment listing booking count
        await prisma.listing.update({
          where: { id: booking.listingId },
          data: { bookingCount: { increment: 1 } },
        });

        break;
      }

      case "payment.failed": {
        const orderId = event.payload.payment.entity.order_id;
        const errorCode = event.payload.payment.entity.error_code;
        const errorDesc = event.payload.payment.entity.error_description;

        const booking = await prisma.booking.update({
          where: { razorpayOrderId: orderId },
          data: {
            paymentStatus: "FAILED",
            status: "CANCELLED",
            cancelReason: `Payment failed: ${errorCode} — ${errorDesc}`,
            cancelledAt: new Date(),
          },
          select: { guestId: true, listing: { select: { title: true } } },
        });

        await prisma.notification.create({
          data: {
            userId: booking.guestId,
            title: "Payment failed",
            body: `Payment for "${booking.listing.title}" could not be processed. Please try again.`,
            link: "/dashboard/guest/bookings",
          },
        });

        break;
      }

      case "refund.processed": {
        const paymentId = event.payload.refund.entity.payment_id;
        const refundAmountPaise = event.payload.refund.entity.amount;

        const booking = await prisma.booking.update({
          where: { razorpayPaymentId: paymentId },
          data: {
            paymentStatus: "REFUNDED",
            status: "REFUNDED",
            refundAmountInr: refundAmountPaise,
          },
          select: { guestId: true, listing: { select: { title: true } } },
        });

        await prisma.notification.create({
          data: {
            userId: booking.guestId,
            title: "Refund processed",
            body: `₹${refundAmountPaise / 100} has been refunded for your booking at "${booking.listing.title}". It will reflect in 5-7 business days.`,
            link: "/dashboard/guest/bookings",
          },
        });

        break;
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

function mapPaymentMethod(method: string): PaymentMethod {
  const map: Record<string, PaymentMethod> = {
    upi: "UPI",
    card: "CARD",
    netbanking: "NETBANKING",
    wallet: "WALLET",
    emi: "EMI",
  };
  return map[method] ?? "CARD";
}
