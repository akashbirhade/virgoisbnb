import { z } from "zod";

// ─── Auth Schemas ───────────────────────────────────────

export const phoneSchema = z
  .string()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

export const otpSchema = z
  .string()
  .regex(/^\d{4,6}$/, "Enter a valid OTP");

export const loginSchema = z.object({
  phone: phoneSchema,
  otp: otpSchema,
});

// ─── Listing Schemas ────────────────────────────────────

export const createListingSchema = z.object({
  title: z
    .string()
    .min(10, "Title must be at least 10 characters")
    .max(100, "Title must be under 100 characters"),
  description: z
    .string()
    .min(50, "Description must be at least 50 characters")
    .max(5000),
  propertyType: z.enum([
    "APARTMENT",
    "HOUSE",
    "VILLA",
    "COTTAGE",
    "FARMHOUSE",
    "HOUSEBOAT",
    "TREEHOUSE",
    "TENT",
    "HERITAGE_HAVELI",
    "STUDIO",
    "BUNGALOW",
    "PALACE",
  ]),
  category: z.enum([
    "BEACH",
    "MOUNTAINS",
    "HERITAGE",
    "JUNGLE",
    "CITY",
    "VILLAGE",
    "LAKEFRONT",
    "DESERT",
    "ISLAND",
    "COUNTRYSIDE",
    "BACKWATERS",
    "HILL_STATION",
    "PILGRIMAGE",
    "SPIRITUAL",
  ]),
  address: z.string().min(5),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  pricePerNightInr: z
    .number()
    .min(50000, "Minimum price is ₹500 per night")
    .max(5000000, "Maximum price is ₹50,000 per night"),
  cleaningFeeInr: z.number().min(0).default(0),
  maxGuests: z.number().int().min(1).max(20),
  bedrooms: z.number().int().min(0).max(50),
  beds: z.number().int().min(1).max(50),
  bathrooms: z.number().min(0).max(50),
  instantBook: z.boolean().default(false),
  selfCheckIn: z.boolean().default(false),
  petsAllowed: z.boolean().default(false),
  smokingAllowed: z.boolean().default(false),
  checkInTime: z.string().default("14:00"),
  checkOutTime: z.string().default("11:00"),
  houseRules: z.string().max(2000).optional(),
  amenities: z
    .array(z.string())
    .min(1, "Add at least one amenity"),
});

export const updateListingSchema = createListingSchema.partial();

// ─── Booking Schemas ────────────────────────────────────

export const createBookingSchema = z
  .object({
    listingId: z.string().cuid(),
    checkIn: z.string().datetime(),
    checkOut: z.string().datetime(),
    guests: z.number().int().min(1).max(20),
    specialRequests: z.string().max(1000).optional(),
  })
  .refine(
    (data) => new Date(data.checkOut) > new Date(data.checkIn),
    "Check-out must be after check-in"
  );

// ─── Review Schemas ─────────────────────────────────────

export const createReviewSchema = z.object({
  bookingId: z.string().cuid(),
  rating: z.number().min(1).max(5),
  cleanliness: z.number().min(1).max(5),
  accuracy: z.number().min(1).max(5),
  checkIn: z.number().min(1).max(5),
  communication: z.number().min(1).max(5),
  location: z.number().min(1).max(5),
  value: z.number().min(1).max(5),
  comment: z
    .string()
    .min(10, "Review must be at least 10 characters")
    .max(2000),
});

// ─── Search Schema ──────────────────────────────────────

export const searchSchema = z.object({
  query: z.string().max(200).optional(),
  category: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().max(500000).optional(),
  guests: z.number().int().min(1).optional(),
  bedrooms: z.number().int().min(0).optional(),
  bathrooms: z.number().min(0).optional(),
  propertyType: z.string().optional(),
  instantBook: z.boolean().optional(),
  superhost: z.boolean().optional(),
  amenities: z.array(z.string()).optional(),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  sortBy: z
    .enum(["price_asc", "price_desc", "rating", "newest"])
    .optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(50).default(20),
});

// ─── Message Schema ─────────────────────────────────────

export const sendMessageSchema = z.object({
  conversationId: z.string().cuid().optional(),
  recipientId: z.string().cuid(),
  content: z.string().min(1).max(5000),
});

// ─── Profile Schema ─────────────────────────────────────

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  bio: z.string().max(500).optional(),
  phone: phoneSchema.optional(),
  image: z.string().url().optional(),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

// ─── Aadhaar Verification ───────────────────────────────

export const aadhaarVerifySchema = z.object({
  aadhaarNumber: z
    .string()
    .regex(/^\d{12}$/, "Aadhaar must be exactly 12 digits"),
  consent: z.literal(true, {
    errorMap: () => ({ message: "You must consent to Aadhaar verification" }),
  }),
});

// ─── WhatsApp Opt-in ────────────────────────────────────

export const whatsappOptInSchema = z.object({
  whatsappPhone: phoneSchema,
  optIn: z.boolean(),
});

// ─── GST Details (for corporate booking) ────────────────

export const gstDetailsSchema = z.object({
  gstin: z
    .string()
    .regex(
      /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/,
      "Enter a valid 15-character GSTIN"
    ),
  companyName: z.string().min(2).max(200),
  companyAddress: z.string().min(5).max(500).optional(),
  state: z.string().min(2),
});

// ─── Cancel Booking ─────────────────────────────────────

export const cancelBookingSchema = z.object({
  reason: z.string().max(500).optional(),
});

// ─── Host Profile ───────────────────────────────────────

export const updateHostProfileSchema = z.object({
  displayName: z.string().min(2).max(50).optional(),
  gstNumber: z
    .string()
    .regex(
      /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/,
      "Enter a valid 15-character GSTIN"
    )
    .optional(),
  panNumber: z
    .string()
    .regex(/^[A-Z]{5}\d{4}[A-Z]{1}$/, "Enter a valid PAN number")
    .optional(),
  payoutMethod: z.enum(["BANK_TRANSFER", "UPI"]).optional(),
  upiId: z
    .string()
    .regex(/^[\w.-]+@[\w]+$/, "Enter a valid UPI ID")
    .optional(),
  bankAccountName: z.string().max(100).optional(),
  bankName: z.string().max(100).optional(),
  bankAccountNo: z.string().max(20).optional(),
  bankIfsc: z
    .string()
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Enter a valid IFSC code")
    .optional(),
  businessName: z.string().max(200).optional(),
  businessAddress: z.string().max(500).optional(),
  businessState: z.string().max(50).optional(),
  languages: z.array(z.enum(["en", "hi", "mr", "ta", "te", "bn"])).optional(),
});
