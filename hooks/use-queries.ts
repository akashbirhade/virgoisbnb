"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  ListingCard,
  SearchFilters,
  SearchResult,
  BookingWithDetails,
  ApiResponse,
} from "@/types";

// ─── Listings ───────────────────────────────────────────

export function useListings(filters: SearchFilters) {
  return useQuery<SearchResult>({
    queryKey: ["listings", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          if (Array.isArray(value)) {
            params.set(key, value.join(","));
          } else {
            params.set(key, String(value));
          }
        }
      });

      const res = await fetch(`/api/listings?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch listings");
      const data: ApiResponse<SearchResult> = await res.json();
      if (!data.success) throw new Error(data.error);
      return data.data!;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: ["listing", id],
    queryFn: async () => {
      const res = await fetch(`/api/listings/${id}`);
      if (!res.ok) throw new Error("Failed to fetch listing");
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      return data.data;
    },
    enabled: !!id,
  });
}

export function useFeaturedListings() {
  return useQuery<ListingCard[]>({
    queryKey: ["listings", "featured"],
    queryFn: async () => {
      const res = await fetch("/api/listings?sortBy=rating&limit=12");
      if (!res.ok) throw new Error("Failed to fetch featured listings");
      const data: ApiResponse<SearchResult> = await res.json();
      if (!data.success) throw new Error(data.error);
      return data.data!.listings;
    },
    staleTime: 1000 * 60 * 5,
  });
}

// ─── Bookings ───────────────────────────────────────────

export function useMyBookings(status?: string) {
  return useQuery<BookingWithDetails[]>({
    queryKey: ["bookings", "mine", status],
    queryFn: async () => {
      const params = status ? `?status=${status}` : "";
      const res = await fetch(`/api/bookings${params}`);
      if (!res.ok) throw new Error("Failed to fetch bookings");
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      return data.data;
    },
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (booking: {
      listingId: string;
      checkIn: string;
      checkOut: string;
      guests: number;
      specialRequests?: string;
    }) => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking),
      });
      if (!res.ok) throw new Error("Failed to create booking");
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}

// ─── Favorites ──────────────────────────────────────────

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (listingId: string) => {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      if (!res.ok) throw new Error("Failed to toggle favorite");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });
}

// ─── AI Search ──────────────────────────────────────────

export function useAISearch() {
  return useMutation({
    mutationFn: async (query: string) => {
      const res = await fetch("/api/ai/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      if (!res.ok) throw new Error("AI search failed");
      return res.json();
    },
  });
}

// ─── Reviews ────────────────────────────────────────────

export function useListingReviews(listingId: string) {
  return useQuery({
    queryKey: ["reviews", listingId],
    queryFn: async () => {
      const res = await fetch(`/api/listings/${listingId}/reviews`);
      if (!res.ok) throw new Error("Failed to fetch reviews");
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      return data.data;
    },
    enabled: !!listingId,
  });
}
