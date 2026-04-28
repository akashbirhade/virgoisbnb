"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  HeroSection,
  CategoryFiltersBar,
  ListingGrid,
  MapViewToggle,
  FloatingMapToggle,
  TrustSection,
  ExperienceCards,
  WhyStayDesiSection,
  HostCTASection,
  LanguageToggle,
} from "@/components/home";
import { useFeaturedListings } from "@/hooks/use-queries";
import { useSearchStore } from "@/store";
import type { ListingCard as ListingCardType } from "@/types";

// ─── Placeholder data for map ───────────────────────────

const PLACEHOLDER_LISTINGS: ListingCardType[] = Array.from({ length: 8 }, (_, i) => ({
  id: `placeholder-${i}`,
  title: [
    "Cozy Beach House in South Goa",
    "Mountain View Cottage, Manali",
    "Heritage Haveli in Jaipur",
    "Treehouse Retreat, Wayanad",
    "Luxury Villa with Pool, Lonavala",
    "Houseboat Experience, Alleppey",
    "Jungle Lodge, Coorg",
    "Studio Apartment, Pondicherry",
  ][i],
  slug: `placeholder-${i}`,
  city: ["Goa", "Manali", "Jaipur", "Wayanad", "Lonavala", "Alleppey", "Coorg", "Pondicherry"][i],
  state: ["Goa", "Himachal Pradesh", "Rajasthan", "Kerala", "Maharashtra", "Kerala", "Karnataka", "Puducherry"][i],
  pricePerNightInr: [350000, 280000, 420000, 500000, 800000, 650000, 320000, 220000][i],
  avgRating: [4.9, 4.8, 4.7, 4.95, 4.85, 4.9, 4.6, 4.8][i],
  reviewCount: [128, 95, 67, 43, 201, 156, 82, 54][i],
  instantBook: i % 2 === 0,
  category: ["BEACH", "MOUNTAINS", "HERITAGE", "JUNGLE", "CITY", "LAKEFRONT", "JUNGLE", "CITY"][i] as ListingCardType["category"],
  propertyType: "HOUSE" as ListingCardType["propertyType"],
  maxGuests: [4, 6, 8, 2, 10, 4, 6, 2][i],
  bedrooms: [2, 3, 4, 1, 5, 2, 3, 1][i],
  beds: [2, 3, 4, 1, 5, 2, 3, 1][i],
  bathrooms: [1, 2, 3, 1, 4, 1, 2, 1][i],
  images: [
    {
      url: `https://images.unsplash.com/photo-${["1499793983394-12eeb90845", "1470770841108-b6c14eb3000", "1524492412937-b28074a5d7d", "1488462237308-ecaa9b78690", "1600596542815-ffad4c1539a", "1544551763-46a013bb70d", "1596394516093-501ba68a003", "1520250497591-112f2f40a3f"][i]}?w=600`,
      cloudinaryId: `p${i}`,
    },
  ],
  host: {
    id: `host-${i}`,
    name: ["Priya", "Arjun", "Kavitha", "Rahul", "Meera", "Vikram", "Ananya", "Dev"][i],
    image: null,
    hostProfile: i < 3 ? { superhost: true } : null,
  },
}));

// ─── Main Page ──────────────────────────────────────────

export default function HomePage() {
  const [hoveredListingId, setHoveredListingId] = useState<string | null>(null);
  const { data: listings } = useFeaturedListings();
  const { isMapView } = useSearchStore();

  const displayListings = listings && listings.length > 0 ? listings : PLACEHOLDER_LISTINGS;

  return (
    <main className="min-h-screen">
      {/* Transparent navbar over hero */}
      <div className="absolute top-0 left-0 right-0 z-50">
        <Navbar variant="transparent" />
      </div>

      {/* 1. Hero with rotating backgrounds & animated search */}
      <HeroSection />

      {/* 2. Sticky category filter bar */}
      <CategoryFiltersBar />

      {/* 4. Map view (shown when toggle is active) */}
      {isMapView && (
        <MapViewToggle
          listings={displayListings}
          hoveredListingId={hoveredListingId}
        />
      )}

      {/* 3. Listing grid with staggered reveal */}
      <ListingGrid onHoverListing={setHoveredListingId} />

      {/* 5. Trust / Stats section with animated counters */}
      <TrustSection />

      {/* 6. Experience cards with parallax scroll */}
      <ExperienceCards />

      {/* Why StayDesi */}
      <WhyStayDesiSection />

      {/* Host CTA */}
      <HostCTASection />

      <Footer />

      {/* Language toggle (EN ↔ HI) */}
      <LanguageToggle />

      {/* Floating map toggle for mobile */}
      <FloatingMapToggle />
    </main>
  );
}
