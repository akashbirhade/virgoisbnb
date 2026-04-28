import type {
  Listing,
  User,
  Booking,
  Review,
  ListingImage,
} from "@prisma/client";

// ─── Listing Types ──────────────────────────────────────

export type ListingWithImages = Listing & {
  images: ListingImage[];
};

export type ListingWithDetails = Listing & {
  images: ListingImage[];
  host: Pick<User, "id" | "name" | "image">;
  _count: { reviews: number; bookings: number };
};

export type ListingCard = Pick<
  Listing,
  | "id"
  | "title"
  | "slug"
  | "city"
  | "state"
  | "pricePerNightInr"
  | "avgRating"
  | "reviewCount"
  | "instantBook"
  | "category"
  | "propertyType"
  | "maxGuests"
  | "bedrooms"
  | "beds"
  | "bathrooms"
> & {
  images: Pick<ListingImage, "url" | "cloudinaryId">[];
  host: Pick<User, "id" | "name" | "image"> & {
    hostProfile?: { superhost: boolean } | null;
  };
  isFavorited?: boolean;
};

// ─── Search Types ───────────────────────────────────────

export interface SearchFilters {
  query?: string;
  category?: string;
  city?: string;
  state?: string;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  bedrooms?: number;
  bathrooms?: number;
  propertyType?: string;
  instantBook?: boolean;
  superhost?: boolean;
  amenities?: string[];
  checkIn?: string;
  checkOut?: string;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  sortBy?: "price_asc" | "price_desc" | "rating" | "newest";
  page?: number;
  limit?: number;
}

export interface SearchResult {
  listings: ListingCard[];
  total: number;
  page: number;
  totalPages: number;
}

// ─── Booking Types ──────────────────────────────────────

export interface BookingBreakdown {
  nightlyRateInr: number;
  nights: number;
  subtotalInr: number;
  cleaningFeeInr: number;
  serviceFeeInr: number;
  gstAmountInr: number;
  totalInr: number;
}

export type BookingWithListing = Booking & {
  listing: ListingWithImages;
};

export type BookingWithDetails = Booking & {
  listing: ListingWithImages & {
    host: Pick<User, "id" | "name" | "image">;
  };
  guest: Pick<User, "id" | "name" | "image">;
  review?: Review | null;
};

// ─── Review Types ───────────────────────────────────────

export type ReviewWithGuest = Review & {
  guest: Pick<User, "id" | "name" | "image">;
};

// ─── API Response Types ─────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── INR Formatting ─────────────────────────────────────

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
