import Razorpay from "razorpay";
import crypto from "crypto";

// ─── Lazy Razorpay Client ───────────────────────────────

let _razorpay: Razorpay | null = null;

function getRazorpay(): Razorpay {
  if (!_razorpay) {
    _razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
  }
  return _razorpay;
}

// ─── Order Creation ─────────────────────────────────────

export interface CreateOrderParams {
  amountPaise: number; // always in paise
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}

export async function createRazorpayOrder({
  amountPaise,
  currency = "INR",
  receipt,
  notes = {},
}: CreateOrderParams) {
  const order = await getRazorpay().orders.create({
    amount: amountPaise,
    currency,
    receipt,
    notes,
  });
  return order;
}

// ─── Signature Verification ─────────────────────────────

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const body = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(signature)
  );
}

export function verifyWebhookSignature(
  body: string,
  signature: string
): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(signature)
  );
}

// ─── Refund ─────────────────────────────────────────────

export async function initiateRefund(
  paymentId: string,
  amountPaise?: number
) {
  const refund = await getRazorpay().payments.refund(paymentId, {
    amount: amountPaise,
  });
  return refund;
}

// ─── Fetch Payment Details ──────────────────────────────

export async function fetchPayment(paymentId: string) {
  return getRazorpay().payments.fetch(paymentId);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  PRICING ENGINE — all amounts in PAISE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * GST on accommodation (SAC 998525):
 *   ≤ ₹7,500/night → 12%
 *   > ₹7,500/night → 18%
 *
 * Accepts the per-night price IN PAISE, returns GST IN PAISE.
 */
export function calculateAccommodationGST(nightlyRatePaise: number): number {
  const nightlyRupees = nightlyRatePaise / 100;
  const gstRate = nightlyRupees > 7500 ? 0.18 : 0.12;
  return Math.round(nightlyRatePaise * gstRate);
}

/**
 * Platform service fee: 5% of accommodation subtotal (paise → paise).
 */
export function calculatePlatformFee(subtotalPaise: number): number {
  return Math.round(subtotalPaise * 0.05);
}

/**
 * GST on platform fee: always 18% (since it's a technology service).
 */
export function calculatePlatformFeeGST(platformFeePaise: number): number {
  return Math.round(platformFeePaise * 0.18);
}

/**
 * Host payout: accommodation subtotal + cleaning fee − 3% host commission.
 */
export function calculateHostPayout(
  subtotalPaise: number,
  cleaningFeePaise: number
): number {
  const gross = subtotalPaise + cleaningFeePaise;
  return Math.round(gross * 0.97);
}

/**
 * Extra guest surcharge.
 */
export function calculateExtraGuestFee(
  guests: number,
  baseGuestCount: number,
  extraGuestFeePaise: number,
  nights: number
): number {
  const extraGuests = Math.max(0, guests - baseGuestCount);
  return extraGuests * extraGuestFeePaise * nights;
}

/**
 * Full price breakdown for a booking. Every field is in PAISE.
 */
export interface PriceBreakdown {
  nightlyRatePaise: number;
  nights: number;
  accommodationSubtotalPaise: number;
  discountPaise: number;
  discountLabel: string | null;
  discountedSubtotalPaise: number;
  extraGuestFeePaise: number;
  cleaningFeePaise: number;
  securityDepositPaise: number;
  platformFeePaise: number;
  platformFeeGSTPaise: number;
  accommodationGSTPaise: number;
  totalGSTPaise: number;
  totalPaise: number;
  hostPayoutPaise: number;
}

export function calculatePriceBreakdown(input: {
  nightlyRatePaise: number;
  nights: number;
  guests: number;
  baseGuestCount: number;
  extraGuestFeePaise: number;
  cleaningFeePaise: number;
  securityDepositPaise: number;
  weeklyDiscountPct: number;
  monthlyDiscountPct: number;
}): PriceBreakdown {
  const accommodationSubtotalPaise = input.nightlyRatePaise * input.nights;

  // Discounts
  let discountPaise = 0;
  let discountLabel: string | null = null;
  if (input.nights >= 28 && input.monthlyDiscountPct > 0) {
    discountPaise = Math.round(accommodationSubtotalPaise * (input.monthlyDiscountPct / 100));
    discountLabel = `Monthly stay discount (${input.monthlyDiscountPct}%)`;
  } else if (input.nights >= 7 && input.weeklyDiscountPct > 0) {
    discountPaise = Math.round(accommodationSubtotalPaise * (input.weeklyDiscountPct / 100));
    discountLabel = `Weekly stay discount (${input.weeklyDiscountPct}%)`;
  }

  const discountedSubtotalPaise = accommodationSubtotalPaise - discountPaise;

  // Extra guests
  const extraGuestFeePaise = calculateExtraGuestFee(
    input.guests,
    input.baseGuestCount,
    input.extraGuestFeePaise,
    input.nights
  );

  // Platform fee + GST on platform fee
  const baseForPlatformFee = discountedSubtotalPaise + extraGuestFeePaise;
  const platformFeePaise = calculatePlatformFee(baseForPlatformFee);
  const platformFeeGSTPaise = calculatePlatformFeeGST(platformFeePaise);

  // Accommodation GST (on nightly rate * nights after discount)
  const accommodationGSTPaise = calculateAccommodationGST(input.nightlyRatePaise) * input.nights;
  // Proportionally reduce if discounted
  const effectiveAccommodationGST = discountPaise > 0
    ? Math.round(accommodationGSTPaise * (discountedSubtotalPaise / accommodationSubtotalPaise))
    : accommodationGSTPaise;

  const totalGSTPaise = effectiveAccommodationGST + platformFeeGSTPaise;

  const totalPaise =
    discountedSubtotalPaise +
    extraGuestFeePaise +
    input.cleaningFeePaise +
    input.securityDepositPaise +
    platformFeePaise +
    totalGSTPaise;

  const hostPayoutPaise = calculateHostPayout(
    discountedSubtotalPaise + extraGuestFeePaise,
    input.cleaningFeePaise
  );

  return {
    nightlyRatePaise: input.nightlyRatePaise,
    nights: input.nights,
    accommodationSubtotalPaise,
    discountPaise,
    discountLabel,
    discountedSubtotalPaise,
    extraGuestFeePaise,
    cleaningFeePaise: input.cleaningFeePaise,
    securityDepositPaise: input.securityDepositPaise,
    platformFeePaise,
    platformFeeGSTPaise,
    accommodationGSTPaise: effectiveAccommodationGST,
    totalGSTPaise,
    totalPaise,
    hostPayoutPaise,
  };
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  REFUND POLICY
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface RefundResult {
  eligible: boolean;
  refundPaise: number;
  refundPercent: number;
  reason: string;
}

/**
 * StayDesi refund policy:
 *   > 7 days before check-in → 100% refund
 *   3–7 days before check-in → 50% refund
 *   < 3 days before check-in → no refund
 *
 * Security deposit is always refunded.
 * Refund is on totalPaise minus security deposit (deposit returned separately).
 */
export function calculateRefund(
  checkIn: Date,
  totalPaise: number,
  securityDepositPaise: number,
  now: Date = new Date()
): RefundResult {
  const daysUntilCheckIn = Math.floor(
    (checkIn.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );
  const refundableAmount = totalPaise - securityDepositPaise;

  if (daysUntilCheckIn > 7) {
    return {
      eligible: true,
      refundPaise: refundableAmount + securityDepositPaise,
      refundPercent: 100,
      reason: `Full refund — cancellation is ${daysUntilCheckIn} days before check-in.`,
    };
  }

  if (daysUntilCheckIn >= 3) {
    const halfRefund = Math.round(refundableAmount * 0.5);
    return {
      eligible: true,
      refundPaise: halfRefund + securityDepositPaise,
      refundPercent: 50,
      reason: `50% refund — cancellation is ${daysUntilCheckIn} days before check-in. Security deposit returned in full.`,
    };
  }

  return {
    eligible: false,
    refundPaise: securityDepositPaise, // only security deposit
    refundPercent: 0,
    reason: `No refund — cancellation is less than 3 days before check-in. Only security deposit (₹${securityDepositPaise / 100}) will be returned.`,
  };
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  INVOICE NUMBER GENERATOR
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function generateInvoiceNumber(): string {
  const now = new Date();
  const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const seq = Date.now().toString(36).toUpperCase().slice(-6);
  return `SD/${fy}-${fy + 1}/${seq}`;
}
