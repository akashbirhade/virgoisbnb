"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import { differenceInDays, addDays, format } from "date-fns";
import { useSession } from "next-auth/react";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  Users,
  ChevronDown,
  ChevronUp,
  Shield,
  Zap,
  Loader2,
  AlertCircle,
  CheckCircle,
  Info,
  Receipt,
  X,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/types";

// ─── Razorpay window type ───────────────────────────────

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  prefill: { name: string; email: string; contact: string };
  notes: Record<string, string>;
  theme: { color: string };
  modal?: { ondismiss?: () => void };
}

interface RazorpayInstance {
  open: () => void;
  close: () => void;
}

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

// ─── Props ──────────────────────────────────────────────

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing: {
    id: string;
    title: string;
    slug: string;
    pricePerNightInr: number; // paise
    cleaningFeeInr: number;
    securityDepositInr: number;
    extraGuestFeeInr: number;
    baseGuestCount: number;
    maxGuests: number;
    weeklyDiscountPct: number;
    monthlyDiscountPct: number;
    instantBook: boolean;
    checkInTime: string;
    checkOutTime: string;
    city: string;
    state: string;
    images: { url: string }[];
    host: { name: string | null };
  };
  blockedDates?: Date[];
  onBookingComplete?: (bookingId: string) => void;
}

// ─── Price breakdown calculation (mirrors server-side) ──

function clientPriceBreakdown(input: {
  nightlyRatePaise: number;
  nights: number;
  guests: number;
  baseGuestCount: number;
  extraGuestFeePaise: number;
  cleaningFeePaise: number;
  securityDepositPaise: number;
  weeklyDiscountPct: number;
  monthlyDiscountPct: number;
}) {
  const accommodationSubtotal = input.nightlyRatePaise * input.nights;

  let discountPaise = 0;
  let discountLabel: string | null = null;
  if (input.nights >= 28 && input.monthlyDiscountPct > 0) {
    discountPaise = Math.round(accommodationSubtotal * (input.monthlyDiscountPct / 100));
    discountLabel = `Monthly stay discount (${input.monthlyDiscountPct}%)`;
  } else if (input.nights >= 7 && input.weeklyDiscountPct > 0) {
    discountPaise = Math.round(accommodationSubtotal * (input.weeklyDiscountPct / 100));
    discountLabel = `Weekly stay discount (${input.weeklyDiscountPct}%)`;
  }

  const discountedSubtotal = accommodationSubtotal - discountPaise;

  const extraGuests = Math.max(0, input.guests - input.baseGuestCount);
  const extraGuestFee = extraGuests * input.extraGuestFeePaise * input.nights;

  const baseForPlatformFee = discountedSubtotal + extraGuestFee;
  const platformFee = Math.round(baseForPlatformFee * 0.05);
  const platformFeeGST = Math.round(platformFee * 0.18);

  const nightlyRateRupees = input.nightlyRatePaise / 100;
  const gstRate = nightlyRateRupees > 7500 ? 0.18 : 0.12;
  let accommodationGST = Math.round(input.nightlyRatePaise * gstRate) * input.nights;
  if (discountPaise > 0) {
    accommodationGST = Math.round(accommodationGST * (discountedSubtotal / accommodationSubtotal));
  }

  const totalGST = accommodationGST + platformFeeGST;

  const total =
    discountedSubtotal +
    extraGuestFee +
    input.cleaningFeePaise +
    input.securityDepositPaise +
    platformFee +
    totalGST;

  return {
    nightlyRatePaise: input.nightlyRatePaise,
    nights: input.nights,
    accommodationSubtotalPaise: accommodationSubtotal,
    discountPaise,
    discountLabel,
    discountedSubtotalPaise: discountedSubtotal,
    extraGuestFeePaise: extraGuestFee,
    cleaningFeePaise: input.cleaningFeePaise,
    securityDepositPaise: input.securityDepositPaise,
    platformFeePaise: platformFee,
    platformFeeGSTPaise: platformFeeGST,
    accommodationGSTPaise: accommodationGST,
    totalGSTPaise: totalGST,
    totalPaise: total,
  };
}

// ─── Steps ──────────────────────────────────────────────

type BookingStep = "dates" | "review" | "payment" | "success";

// ─── Component ──────────────────────────────────────────

export default function BookingModal({
  open,
  onOpenChange,
  listing,
  blockedDates = [],
  onBookingComplete,
}: BookingModalProps) {
  const { data: session } = useSession();

  const [step, setStep] = useState<BookingStep>("dates");
  const [guests, setGuests] = useState(1);
  const [specialRequests, setSpecialRequests] = useState("");
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [completedBookingId, setCompletedBookingId] = useState<string | null>(null);

  const [dateRange, setDateRange] = useState<Range>({
    startDate: addDays(new Date(), 1),
    endDate: addDays(new Date(), 2),
    key: "selection",
  });

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setStep("dates");
      setGuests(1);
      setSpecialRequests("");
      setShowBreakdown(false);
      setCompletedBookingId(null);
    }
  }, [open]);

  // Compute nights and price
  const nights = useMemo(() => {
    if (!dateRange.startDate || !dateRange.endDate) return 0;
    return Math.max(1, differenceInDays(dateRange.endDate, dateRange.startDate));
  }, [dateRange]);

  const breakdown = useMemo(() => {
    if (nights === 0) return null;
    return clientPriceBreakdown({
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
  }, [nights, guests, listing]);

  // ─── Create Booking Mutation ────────────────────────

  const createBooking = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          checkIn: dateRange.startDate?.toISOString(),
          checkOut: dateRange.endDate?.toISOString(),
          guests,
          specialRequests: specialRequests || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create booking");
      }
      return res.json();
    },
    onSuccess: (data) => {
      setCompletedBookingId(data.data.booking.id);
      setStep("payment");
    },
  });

  // ─── Create Payment Order + Razorpay Checkout ───────

  const initiatePayment = useMutation({
    mutationFn: async (bookingId: string) => {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create payment order");
      }
      return res.json();
    },
    onSuccess: (data) => {
      openRazorpayCheckout(data.data);
    },
  });

  // ─── Verify Payment Mutation ────────────────────────

  const verifyPayment = useMutation({
    mutationFn: async (response: RazorpayResponse) => {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        }),
      });
      if (!res.ok) throw new Error("Payment verification failed");
      return res.json();
    },
    onSuccess: () => {
      setStep("success");
      if (completedBookingId) onBookingComplete?.(completedBookingId);
    },
  });

  // ─── Razorpay Checkout ──────────────────────────────

  const openRazorpayCheckout = useCallback(
    (orderData: {
      razorpayOrderId: string;
      razorpayKeyId: string;
      amount: number;
      prefill: { name: string; email: string; contact: string };
      notes: Record<string, string>;
    }) => {
      const options: RazorpayOptions = {
        key: orderData.razorpayKeyId,
        amount: orderData.amount,
        currency: "INR",
        name: "StayDesi",
        description: `Booking: ${listing.title}`,
        order_id: orderData.razorpayOrderId,
        handler: (response) => verifyPayment.mutate(response),
        prefill: orderData.prefill,
        notes: orderData.notes,
        theme: { color: "#E11D48" },
        modal: {
          ondismiss: () => {
            // User closed Razorpay modal — stay on payment step
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    },
    [listing.title, verifyPayment]
  );

  // ─── Helpers ────────────────────────────────────────

  const paise = (p: number) => formatINR(p / 100);

  const handleDateChange = (ranges: RangeKeyDict) => {
    setDateRange(ranges.selection);
  };

  const isDateBlocked = (date: Date) => {
    return blockedDates.some(
      (blocked) => blocked.toDateString() === date.toDateString()
    );
  };

  const isLoading =
    createBooking.isPending || initiatePayment.isPending || verifyPayment.isPending;

  const error =
    createBooking.error?.message ||
    initiatePayment.error?.message ||
    verifyPayment.error?.message;

  // ─── Render ─────────────────────────────────────────

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-0">
        {/* Header */}
        <DialogHeader className="sticky top-0 z-10 bg-white border-b px-6 py-4">
          <DialogTitle className="text-lg font-semibold">
            {step === "dates" && "Select dates"}
            {step === "review" && "Review booking"}
            {step === "payment" && "Complete payment"}
            {step === "success" && "Booking confirmed!"}
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-6">
          <AnimatePresence mode="wait">
            {/* ─── STEP 1: Date & Guest Selection ───── */}
            {step === "dates" && (
              <motion.div
                key="dates"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5 pt-4"
              >
                {/* Date picker */}
                <div className="flex justify-center">
                  <DateRange
                    ranges={[dateRange]}
                    onChange={handleDateChange}
                    minDate={new Date()}
                    rangeColors={["#E11D48"]}
                    months={1}
                    direction="vertical"
                    showDateDisplay={false}
                    disabledDay={isDateBlocked}
                  />
                </div>

                {/* Date summary */}
                {dateRange.startDate && dateRange.endDate && (
                  <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                    <CalendarDays className="h-5 w-5 text-gray-500" />
                    <div className="text-sm">
                      <span className="font-medium">
                        {format(dateRange.startDate, "MMM d")} —{" "}
                        {format(dateRange.endDate, "MMM d, yyyy")}
                      </span>
                      <span className="text-gray-500 ml-2">
                        · {nights} night{nights > 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                )}

                {/* Guest selector */}
                <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-gray-500" />
                    <span className="text-sm font-medium">Guests</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setGuests(Math.max(1, guests - 1))}
                      disabled={guests <= 1}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-medium">{guests}</span>
                    <button
                      type="button"
                      onClick={() => setGuests(Math.min(listing.maxGuests, guests + 1))}
                      disabled={guests >= listing.maxGuests}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Quick price preview */}
                {breakdown && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      {paise(listing.pricePerNightInr)} × {nights} night{nights > 1 ? "s" : ""}
                    </span>
                    <span className="font-semibold text-lg">{paise(breakdown.totalPaise)}</span>
                  </div>
                )}

                <Button
                  className="w-full"
                  size="xl"
                  onClick={() => setStep("review")}
                  disabled={nights === 0}
                >
                  Continue
                </Button>
              </motion.div>
            )}

            {/* ─── STEP 2: Review & Price Breakdown ──── */}
            {step === "review" && breakdown && (
              <motion.div
                key="review"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5 pt-4"
              >
                {/* Listing summary */}
                <div className="flex gap-4 bg-gray-50 rounded-xl p-4">
                  {listing.images[0] && (
                    <img
                      src={listing.images[0].url}
                      alt={listing.title}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">{listing.title}</h3>
                    <p className="text-xs text-gray-500">
                      {listing.city}, {listing.state}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Hosted by {listing.host.name}
                    </p>
                  </div>
                </div>

                {/* Trip details */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Dates</span>
                    <span className="font-medium">
                      {dateRange.startDate && format(dateRange.startDate, "d MMM")} —{" "}
                      {dateRange.endDate && format(dateRange.endDate, "d MMM yyyy")}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Guests</span>
                    <span className="font-medium">
                      {guests} guest{guests > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Check-in / out</span>
                    <span className="font-medium">
                      {listing.checkInTime} / {listing.checkOutTime}
                    </span>
                  </div>
                </div>

                <div className="border-t" />

                {/* Price breakdown */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowBreakdown(!showBreakdown)}
                    className="flex items-center justify-between w-full text-sm font-medium"
                  >
                    <span>Price breakdown</span>
                    {showBreakdown ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  <AnimatePresence>
                    {showBreakdown && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden space-y-2"
                      >
                        {/* Base price */}
                        <LineItem
                          label={`${paise(breakdown.nightlyRatePaise)} × ${nights} night${nights > 1 ? "s" : ""}`}
                          amount={breakdown.accommodationSubtotalPaise}
                        />

                        {/* Discount */}
                        {breakdown.discountPaise > 0 && breakdown.discountLabel && (
                          <LineItem
                            label={breakdown.discountLabel}
                            amount={-breakdown.discountPaise}
                            className="text-green-600"
                          />
                        )}

                        {/* Extra guests */}
                        {breakdown.extraGuestFeePaise > 0 && (
                          <LineItem
                            label={`Extra guest fee (${guests - listing.baseGuestCount} guests × ${nights} nights)`}
                            amount={breakdown.extraGuestFeePaise}
                          />
                        )}

                        {/* Cleaning fee */}
                        {breakdown.cleaningFeePaise > 0 && (
                          <LineItem
                            label="Cleaning fee"
                            amount={breakdown.cleaningFeePaise}
                          />
                        )}

                        {/* Platform fee */}
                        <LineItem
                          label="StayDesi service fee (5%)"
                          amount={breakdown.platformFeePaise}
                        />

                        {/* GST breakdown */}
                        <div className="pl-2 border-l-2 border-gray-200 space-y-1">
                          <LineItem
                            label={`Accommodation GST (${listing.pricePerNightInr / 100 > 7500 ? "18%" : "12%"})`}
                            amount={breakdown.accommodationGSTPaise}
                            small
                          />
                          <LineItem
                            label="GST on service fee (18%)"
                            amount={breakdown.platformFeeGSTPaise}
                            small
                          />
                        </div>

                        {/* Security deposit */}
                        {breakdown.securityDepositPaise > 0 && (
                          <LineItem
                            label="Security deposit (refundable)"
                            amount={breakdown.securityDepositPaise}
                          />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Total */}
                  <div className="border-t pt-3 flex justify-between items-center">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold text-xl">
                      {paise(breakdown.totalPaise)}
                    </span>
                  </div>
                </div>

                {/* Special requests */}
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Special requests (optional)
                  </label>
                  <textarea
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Early check-in, extra pillows, dietary needs…"
                    className="w-full border rounded-lg px-3 py-2 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    maxLength={500}
                  />
                </div>

                {/* Cancellation policy */}
                <div className="bg-blue-50 rounded-lg p-3 text-xs text-blue-700 space-y-1">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Info className="h-3.5 w-3.5" />
                    Cancellation policy
                  </div>
                  <ul className="space-y-0.5 pl-5 list-disc">
                    <li>&gt;7 days before check-in → full refund</li>
                    <li>3–7 days → 50% refund</li>
                    <li>&lt;3 days → no refund (deposit returned)</li>
                  </ul>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-center gap-2 bg-red-50 text-red-700 rounded-lg px-3 py-2 text-sm">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {error}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setStep("dates")}
                    disabled={isLoading}
                  >
                    Back
                  </Button>
                  <Button
                    className="flex-1"
                    size="xl"
                    onClick={() => createBooking.mutate()}
                    disabled={isLoading}
                    loading={createBooking.isPending}
                  >
                    {listing.instantBook ? (
                      <span className="flex items-center gap-2">
                        <Zap className="h-4 w-4" /> Instant Book
                      </span>
                    ) : (
                      "Request to Book"
                    )}
                  </Button>
                </div>
              </motion.div>
            )}

            {/* ─── STEP 3: Payment ───────────────────── */}
            {step === "payment" && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5 pt-4 text-center"
              >
                <div className="flex flex-col items-center gap-4 py-8">
                  <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center">
                    <Receipt className="h-8 w-8 text-rose-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Booking created!</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Complete payment to confirm your stay.
                    </p>
                  </div>
                  {breakdown && (
                    <p className="text-2xl font-bold">{paise(breakdown.totalPaise)}</p>
                  )}
                </div>

                {/* Payment method info */}
                <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2">
                  <p className="text-sm font-medium">Pay securely via Razorpay</p>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                    <span className="bg-white px-2 py-1 rounded border">UPI</span>
                    <span className="bg-white px-2 py-1 rounded border">Cards</span>
                    <span className="bg-white px-2 py-1 rounded border">Net Banking</span>
                    <span className="bg-white px-2 py-1 rounded border">Wallets</span>
                    <span className="bg-white px-2 py-1 rounded border">EMI</span>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 bg-red-50 text-red-700 rounded-lg px-3 py-2 text-sm">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <Button
                  className="w-full"
                  size="xl"
                  onClick={() => {
                    if (completedBookingId) {
                      initiatePayment.mutate(completedBookingId);
                    }
                  }}
                  disabled={isLoading}
                  loading={initiatePayment.isPending || verifyPayment.isPending}
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Pay {breakdown ? paise(breakdown.totalPaise) : ""}
                </Button>

                <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
                  <Shield className="h-3 w-3" />
                  256-bit SSL encrypted · PCI DSS compliant
                </p>
              </motion.div>
            )}

            {/* ─── STEP 4: Success ───────────────────── */}
            {step === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-5 pt-4 text-center"
              >
                <div className="flex flex-col items-center gap-4 py-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.1 }}
                    className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center"
                  >
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </motion.div>
                  <div>
                    <h3 className="font-semibold text-lg">You&apos;re all set!</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Your booking at <span className="font-medium">{listing.title}</span> is
                      confirmed.
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl px-6 py-4 text-sm space-y-1 w-full text-left">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Dates</span>
                      <span className="font-medium">
                        {dateRange.startDate && format(dateRange.startDate, "d MMM")} —{" "}
                        {dateRange.endDate && format(dateRange.endDate, "d MMM yyyy")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Guests</span>
                      <span className="font-medium">{guests}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Check-in</span>
                      <span className="font-medium">{listing.checkInTime}</span>
                    </div>
                    {breakdown && (
                      <div className="flex justify-between border-t pt-1 mt-1">
                        <span className="text-gray-500">Total paid</span>
                        <span className="font-bold">{paise(breakdown.totalPaise)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => onOpenChange(false)}
                  >
                    Close
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => {
                      window.location.href = `/dashboard/guest/bookings/${completedBookingId}`;
                    }}
                  >
                    View Booking
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Line Item Component ────────────────────────────────

function LineItem({
  label,
  amount,
  className = "",
  small = false,
}: {
  label: string;
  amount: number;
  className?: string;
  small?: boolean;
}) {
  const isNegative = amount < 0;
  const display = formatINR(Math.abs(amount) / 100);

  return (
    <div
      className={`flex justify-between ${small ? "text-xs text-gray-500" : "text-sm"} ${className}`}
    >
      <span className="text-gray-600">{label}</span>
      <span className={isNegative ? "text-green-600" : ""}>
        {isNegative ? `−${display}` : display}
      </span>
    </div>
  );
}
