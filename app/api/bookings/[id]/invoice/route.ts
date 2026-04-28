import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// SAC code for hotel/accommodation services
const SAC_CODE = "998525";

// IGST vs CGST+SGST depends on inter-state vs intra-state supply
function getGSTBreakdown(
  totalGSTPaise: number,
  supplierState: string | null,
  recipientState: string | null
) {
  const isInterState =
    supplierState && recipientState && supplierState !== recipientState;

  if (isInterState) {
    return {
      cgstPaise: 0,
      sgstPaise: 0,
      igstPaise: totalGSTPaise,
      gstType: "IGST" as const,
    };
  }

  return {
    cgstPaise: Math.round(totalGSTPaise / 2),
    sgstPaise: Math.round(totalGSTPaise / 2),
    igstPaise: 0,
    gstType: "CGST+SGST" as const,
  };
}

export async function GET(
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

    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        listing: {
          select: {
            title: true,
            address: true,
            city: true,
            state: true,
            hostId: true,
          },
        },
        guest: {
          select: { name: true, email: true, phone: true },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, error: "Booking not found" },
        { status: 404 }
      );
    }

    // Allow guest or host to view invoice
    if (
      booking.guestId !== session.user.id &&
      booking.listing.hostId !== session.user.id
    ) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 403 }
      );
    }

    if (booking.paymentStatus !== "CAPTURED" && booking.paymentStatus !== "REFUNDED") {
      return NextResponse.json(
        { success: false, error: "Invoice available only for completed payments" },
        { status: 400 }
      );
    }

    // Fetch host's GST info
    const hostProfile = await prisma.hostProfile.findUnique({
      where: { userId: booking.listing.hostId },
      select: {
        gstNumber: true,
        gstVerified: true,
        panNumber: true,
        businessName: true,
        businessAddress: true,
        businessState: true,
      },
    });

    // Check for corporate GST invoice request
    const { searchParams } = new URL(request.url);
    const recipientGSTIN = searchParams.get("gstin");
    const recipientCompanyName = searchParams.get("company");
    const recipientState = searchParams.get("state");

    // Determine GST rate based on nightly rate
    const nightlyRateRupees = booking.nightlyRateInr / 100;
    const accommodationGSTRate = nightlyRateRupees > 7500 ? 18 : 12;

    // Compute CGST/SGST vs IGST
    const supplierState = hostProfile?.businessState ?? booking.listing.state;
    const gstBreakdown = getGSTBreakdown(
      booking.gstAmountInr,
      supplierState,
      recipientState ?? booking.listing.state
    );

    // Build GST invoice data
    const invoice = {
      invoiceNumber: booking.invoiceNumber,
      invoiceDate: booking.createdAt.toISOString(),
      sacCode: SAC_CODE,

      // Supplier (Host)
      supplier: {
        gstin: hostProfile?.gstNumber || null,
        gstVerified: hostProfile?.gstVerified || false,
        pan: hostProfile?.panNumber || null,
        businessName: hostProfile?.businessName || null,
        businessAddress: hostProfile?.businessAddress || null,
        state: supplierState,
      },

      // Recipient (Guest / Corporate)
      recipient: {
        name: recipientCompanyName || booking.guest.name,
        email: booking.guest.email,
        phone: booking.guest.phone,
        gstin: recipientGSTIN || null,
        state: recipientState || null,
        isCorporate: !!recipientGSTIN,
      },

      // Property details
      property: {
        name: booking.listing.title,
        address: booking.listing.address,
        city: booking.listing.city,
        state: booking.listing.state,
      },

      // Booking details
      booking: {
        id: booking.id,
        checkIn: booking.checkIn.toISOString(),
        checkOut: booking.checkOut.toISOString(),
        nights: booking.nights,
        guests: booking.guests,
      },

      // Price breakdown (all in rupees for display)
      lineItems: [
        {
          description: `Accommodation (${booking.nights} nights × ₹${nightlyRateRupees}/night)`,
          sacCode: SAC_CODE,
          amount: booking.subtotalInr / 100,
          gstRate: accommodationGSTRate,
        },
        ...(booking.cleaningFeeInr > 0
          ? [
              {
                description: "Cleaning fee",
                sacCode: SAC_CODE,
                amount: booking.cleaningFeeInr / 100,
                gstRate: accommodationGSTRate,
              },
            ]
          : []),
        ...(booking.securityDepositInr > 0
          ? [
              {
                description: "Security deposit (refundable)",
                sacCode: SAC_CODE,
                amount: booking.securityDepositInr / 100,
                gstRate: 0,
              },
            ]
          : []),
        {
          description: "StayDesi platform service fee",
          sacCode: "998599", // Other support services
          amount: booking.serviceFeeInr / 100,
          gstRate: 18,
        },
      ],

      // Totals
      subtotal: booking.subtotalInr / 100,
      cleaningFee: booking.cleaningFeeInr / 100,
      securityDeposit: booking.securityDepositInr / 100,
      platformFee: booking.serviceFeeInr / 100,
      discount: booking.discountInr / 100,
      gstAmount: booking.gstAmountInr / 100,
      total: booking.totalInr / 100,

      // Payment details
      payment: {
        method: booking.paymentMethod,
        razorpayPaymentId: booking.razorpayPaymentId,
        status: booking.paymentStatus,
      },

      // Refund info (if applicable)
      ...(booking.refundAmountInr
        ? {
            refund: {
              amount: booking.refundAmountInr / 100,
              status: booking.paymentStatus,
            },
          }
        : {}),

      // Regulatory
      placeOfSupply: booking.listing.state,
      gstBreakdown: {
        type: gstBreakdown.gstType,
        cgst: gstBreakdown.cgstPaise / 100,
        sgst: gstBreakdown.sgstPaise / 100,
        igst: gstBreakdown.igstPaise / 100,
      },
      hsnSacNote:
        "SAC 998525: Accommodation services in hotels, inns, guest houses, campgrounds, and other lodging.",
    };

    // If corporate GSTIN provided, save/update the GSTInvoice record
    if (recipientGSTIN) {
      await prisma.gSTInvoice.upsert({
        where: { bookingId: booking.id },
        update: {
          recipientGSTIN,
          recipientName: recipientCompanyName || booking.guest.name || "",
          recipientState: recipientState || booking.listing.state,
        },
        create: {
          bookingId: booking.id,
          invoiceNumber: booking.invoiceNumber || `SD-GST-${booking.id.slice(-8)}`,
          supplierGSTIN: hostProfile?.gstNumber,
          supplierPAN: hostProfile?.panNumber,
          supplierName: hostProfile?.businessName || "Host",
          supplierAddress: hostProfile?.businessAddress || booking.listing.address,
          recipientGSTIN,
          recipientName: recipientCompanyName || booking.guest.name || "",
          recipientState: recipientState || booking.listing.state,
          placeOfSupply: booking.listing.state,
          subtotalPaise: booking.subtotalInr,
          cgstPaise: gstBreakdown.cgstPaise,
          sgstPaise: gstBreakdown.sgstPaise,
          igstPaise: gstBreakdown.igstPaise,
          platformFeePaise: booking.serviceFeeInr,
          totalPaise: booking.totalInr,
        },
      });
    }

    return NextResponse.json({ success: true, data: invoice });
  } catch (error) {
    console.error("Invoice generation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate invoice" },
      { status: 500 }
    );
  }
}
