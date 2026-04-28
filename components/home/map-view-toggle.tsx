"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Map as MapIcon, Grid3X3, X, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ListingCardAnimated } from "./listing-card-animated";
import { formatINR } from "@/types";
import { useSearchStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import type { ListingCard as ListingCardType } from "@/types";

// ─── Approximate coordinates for Indian cities ──────────

const CITY_COORDS: Record<string, [number, number]> = {
  Goa: [15.2993, 74.124],
  Manali: [32.2396, 77.1887],
  Jaipur: [26.9124, 75.7873],
  Wayanad: [11.6854, 76.132],
  Lonavala: [18.7546, 73.4062],
  Alleppey: [9.4981, 76.3388],
  Coorg: [12.3375, 75.8069],
  Pondicherry: [11.9416, 79.8083],
  Kerala: [10.8505, 76.2711],
  Mumbai: [19.076, 72.8777],
  Delhi: [28.7041, 77.1025],
  Bangalore: [12.9716, 77.5946],
  Udaipur: [24.5854, 73.7125],
  Rishikesh: [30.0869, 78.2676],
  Shimla: [31.1048, 77.1734],
  Ooty: [11.4102, 76.6950],
};

// ─── Price Marker ───────────────────────────────────────

function PriceMarker({
  listing,
  isActive,
  onClick,
}: {
  listing: ListingCardType;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.1, zIndex: 50 }}
      animate={isActive ? { scale: 1.15 } : { scale: 1 }}
      className={cn(
        "absolute rounded-full px-3 py-1.5 text-xs font-bold shadow-md transition-colors whitespace-nowrap z-10",
        isActive
          ? "bg-foreground text-background shadow-lg ring-2 ring-brand-500"
          : "bg-background text-foreground hover:bg-foreground hover:text-background"
      )}
    >
      {formatINR(listing.pricePerNightInr / 100)}
      {/* Pulse ring when active */}
      {isActive && (
        <motion.span
          className="absolute -inset-1 rounded-full border-2 border-brand-500"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </motion.button>
  );
}

// ─── Map View Component ─────────────────────────────────

interface MapViewToggleProps {
  listings: ListingCardType[];
  hoveredListingId?: string | null;
}

export function MapViewToggle({ listings, hoveredListingId }: MapViewToggleProps) {
  const t = useTranslation();
  const { isMapView, toggleMapView } = useSearchStore();
  const [selectedListing, setSelectedListing] = useState<string | null>(null);
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  // Position markers based on city coordinates
  const markersWithPositions = useMemo(() => {
    return listings.map((listing) => {
      const coords = CITY_COORDS[listing.city];
      return { listing, coords };
    });
  }, [listings]);

  if (!isMapView) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "70vh" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className="container mb-8 overflow-hidden rounded-2xl border shadow-lg"
      >
        <div className="flex h-full">
          {/* Left: Scrollable listing cards */}
          <div className="w-full md:w-[380px] lg:w-[420px] overflow-y-auto border-r bg-background p-4 space-y-4 scrollbar-hide">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-sm">
                {listings.length} stays
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleMapView}
                className="gap-1 text-xs"
              >
                <X className="h-3 w-3" />
                Close map
              </Button>
            </div>
            {listings.map((listing) => (
              <motion.div
                key={listing.id}
                animate={{
                  scale: hoveredListingId === listing.id || selectedListing === listing.id ? 1.02 : 1,
                  backgroundColor:
                    selectedListing === listing.id ? "hsl(var(--accent))" : "transparent",
                }}
                className="rounded-xl p-2 transition-colors cursor-pointer"
                onMouseEnter={() => setSelectedListing(listing.id)}
                onMouseLeave={() => setSelectedListing(null)}
              >
                <ListingCardAnimated listing={listing} />
              </motion.div>
            ))}
          </div>

          {/* Right: Map */}
          <div className="hidden md:flex flex-1 relative bg-muted/50 items-center justify-center overflow-hidden">
            {/* CSS-based map visualization */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-green-50 to-yellow-50 dark:from-blue-950/30 dark:via-green-950/30 dark:to-yellow-950/30">
              {/* India outline placeholder */}
              <div className="absolute inset-8 border-2 border-dashed border-muted-foreground/10 rounded-3xl" />

              {/* Price markers positioned roughly */}
              {markersWithPositions.map(({ listing, coords }) => {
                if (!coords) return null;
                // Map coordinates to percentage positions
                // India roughly: lat 8-35, lon 68-97
                const left = ((coords[1] - 68) / 29) * 80 + 10; // 10-90%
                const top = ((35 - coords[0]) / 27) * 80 + 10; // invert lat

                return (
                  <div
                    key={listing.id}
                    style={{
                      left: `${Math.min(90, Math.max(10, left))}%`,
                      top: `${Math.min(90, Math.max(10, top))}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <PriceMarker
                      listing={listing}
                      isActive={hoveredListingId === listing.id || selectedListing === listing.id}
                      onClick={() => setSelectedListing(listing.id)}
                    />
                  </div>
                );
              })}
            </div>

            {/* Mapbox CTA if no token */}
            {!mapboxToken && (
              <div className="absolute bottom-4 left-4 right-4 bg-background/90 backdrop-blur-sm rounded-lg p-3 text-center text-xs text-muted-foreground border">
                Add <code className="bg-muted px-1 rounded">NEXT_PUBLIC_MAPBOX_TOKEN</code> for interactive Mapbox maps
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Floating Map Toggle Button (for mobile) ────────────

export function FloatingMapToggle() {
  const t = useTranslation();
  const { isMapView, toggleMapView } = useSearchStore();

  return (
    <motion.button
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 md:hidden flex items-center gap-2 rounded-full bg-foreground text-background px-5 py-3 shadow-2xl text-sm font-medium"
      onClick={toggleMapView}
    >
      {isMapView ? (
        <>
          <Grid3X3 className="h-4 w-4" />
          {t("featured.grid")}
        </>
      ) : (
        <>
          <MapIcon className="h-4 w-4" />
          {t("featured.map")}
        </>
      )}
    </motion.button>
  );
}
