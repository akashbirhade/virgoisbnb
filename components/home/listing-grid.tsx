"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { Grid3X3, Map as MapIcon, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingCardAnimated } from "./listing-card-animated";
import { ListingGridSkeleton } from "@/components/listings/listing-skeleton";
import { useFeaturedListings } from "@/hooks/use-queries";
import { useSearchStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import type { ListingCard as ListingCardType } from "@/types";

// ─── Placeholder Data ───────────────────────────────────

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

// ─── Component ──────────────────────────────────────────

interface ListingGridProps {
  onHoverListing?: (id: string | null) => void;
}

export function ListingGrid({ onHoverListing }: ListingGridProps) {
  const t = useTranslation();
  const { data: listings, isLoading } = useFeaturedListings();
  const { isMapView, toggleMapView } = useSearchStore();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  const displayListings = listings && listings.length > 0 ? listings : PLACEHOLDER_LISTINGS;

  return (
    <section ref={ref} className="py-16 md:py-24 bg-muted/30">
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-10 flex items-end justify-between"
        >
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              {t("featured.title")}
            </h2>
            <p className="mt-2 text-muted-foreground text-lg">
              {t("featured.subtitle")}
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant={isMapView ? "outline" : "secondary"}
              size="sm"
              onClick={() => isMapView && toggleMapView()}
              className="gap-2 rounded-full"
            >
              <Grid3X3 className="h-4 w-4" />
              {t("featured.grid")}
            </Button>
            <Button
              variant={!isMapView ? "outline" : "secondary"}
              size="sm"
              onClick={() => !isMapView && toggleMapView()}
              className="gap-2 rounded-full"
            >
              <MapIcon className="h-4 w-4" />
              {t("featured.map")}
            </Button>
          </div>
        </motion.div>

        {/* Grid */}
        {isLoading ? (
          <ListingGridSkeleton />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayListings.map((listing, index) => (
              <ListingCardAnimated
                key={listing.id}
                listing={listing}
                index={index}
                onHover={onHoverListing}
              />
            ))}
          </div>
        )}

        {/* View all CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <Button asChild variant="outline" size="lg" className="gap-2 rounded-full">
            <Link href="/search">
              {t("featured.viewAll")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
