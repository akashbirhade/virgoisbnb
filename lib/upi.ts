// ─── UPI Deep Link Payment ──────────────────────────────
// Generate UPI intent URLs for direct app launches (GPay, PhonePe, Paytm)

interface UPIPaymentParams {
  payeeVPA: string;      // Merchant UPI VPA (e.g., "staydesi@razorpay")
  payeeName: string;     // Display name
  amount: number;        // In rupees (NOT paise)
  transactionRef: string;// Unique reference (razorpay order ID)
  transactionNote: string;
  merchantCode?: string; // MCC code
  currency?: string;
}

/**
 * Generate a UPI intent URL (upi://pay?...)
 * This can be opened directly on mobile to launch UPI apps
 */
export function generateUPIIntentURL(params: UPIPaymentParams): string {
  const {
    payeeVPA,
    payeeName,
    amount,
    transactionRef,
    transactionNote,
    merchantCode,
    currency = "INR",
  } = params;

  const upiParams = new URLSearchParams({
    pa: payeeVPA,
    pn: payeeName,
    am: amount.toFixed(2),
    tr: transactionRef,
    tn: transactionNote,
    cu: currency,
    mode: "02", // 02 = QR / intent
  });

  if (merchantCode) {
    upiParams.set("mc", merchantCode);
  }

  return `upi://pay?${upiParams.toString()}`;
}

/**
 * Generate deep links for specific UPI apps
 */
export function generateUPIDeepLinks(params: UPIPaymentParams) {
  const intentURL = generateUPIIntentURL(params);
  const encodedURL = encodeURIComponent(intentURL);

  return {
    // Generic UPI intent (works on any UPI app)
    generic: intentURL,

    // Google Pay
    gpay: `tez://upi/${intentURL.replace("upi://", "")}`,

    // PhonePe
    phonepe: `phonepe://pay?${intentURL.replace("upi://pay?", "")}`,

    // Paytm
    paytm: `paytmmp://pay?${intentURL.replace("upi://pay?", "")}`,

    // BHIM
    bhim: intentURL,

    // Web fallback (for desktop)
    webFallback: `https://upi.link/pay?${intentURL.replace("upi://pay?", "")}`,

    // QR code data (same as intent URL)
    qrData: intentURL,
  };
}

/**
 * Create UPI payment links for a booking
 */
export function createBookingUPILinks(options: {
  orderId: string;
  amount: number; // in paise
  listingTitle: string;
  bookingId: string;
}) {
  const payeeVPA = process.env.UPI_MERCHANT_VPA ?? "staydesi@razorpay";
  const payeeName = "StayDesi";

  return generateUPIDeepLinks({
    payeeVPA,
    payeeName,
    amount: options.amount / 100, // paise to rupees
    transactionRef: options.orderId,
    transactionNote: `StayDesi Booking: ${options.listingTitle} (${options.bookingId})`,
  });
}

/**
 * Validate UPI VPA format
 */
export function isValidUPIVPA(vpa: string): boolean {
  // UPI VPA format: username@bankhandle
  return /^[\w.-]+@[\w]+$/.test(vpa);
}

/**
 * Get popular UPI apps for display
 */
export const UPI_APPS = [
  {
    id: "gpay",
    name: "Google Pay",
    icon: "/icons/gpay.svg",
    color: "#4285F4",
    scheme: "tez",
  },
  {
    id: "phonepe",
    name: "PhonePe",
    icon: "/icons/phonepe.svg",
    color: "#5f259f",
    scheme: "phonepe",
  },
  {
    id: "paytm",
    name: "Paytm",
    icon: "/icons/paytm.svg",
    color: "#00BAF2",
    scheme: "paytmmp",
  },
  {
    id: "bhim",
    name: "BHIM UPI",
    icon: "/icons/bhim.svg",
    color: "#00695c",
    scheme: "upi",
  },
] as const;
