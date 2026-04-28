"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { motion } from "framer-motion";
import { SlidersHorizontal, Map as MapIcon, Grid3X3 } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { CategoryFilters } from "@/components/search/search-bar";
import { ListingCard } from "@/components/listings/listing-card";
import { ListingGridSkeleton } from "@/components/listings/listing-skeleton";
import { Button } from "@/components/ui/button";
import { useListings } from "@/hooks/use-queries";
import { useSearchStore } from "@/store";

function SearchResults() {
  const searchParams = useSearchParams();
  const { filters, isMapView, toggleMapView } = useSearchStore();

  // Merge URL params with store filters
  const mergedFilters = {
    ...filters,
    query: searchParams.get("query") ?? filters.query,
    category: searchParams.get("category") ?? filters.category,
    city: searchParams.get("city") ?? filters.city,
  };

  const { data, isLoading, error } = useListings(mergedFilters);

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="container py-6">
        {/* Filters bar */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex-1 overflow-hidden">
            <CategoryFilters />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" className="gap-2 rounded-full">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </Button>
            <div className="hidden md:flex items-center gap-1 border rounded-full p-1">
              <Button
                variant={!isMapView ? "secondary" : "ghost"}
                size="sm"
                className="rounded-full h-8 px-3"
                onClick={() => isMapView && toggleMapView()}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={isMapView ? "secondary" : "ghost"}
                size="sm"
                className="rounded-full h-8 px-3"
                onClick={() => !isMapView && toggleMapView()}
              >
                <MapIcon className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Results header */}
        {data && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 text-sm text-muted-foreground"
          >
            {data.total} stay{data.total !== 1 ? "s" : ""} found
            {mergedFilters.query && ` for "${mergedFilters.query}"`}
            {mergedFilters.city && ` in ${mergedFilters.city}`}
          </motion.p>
        )}

        {/* Listings */}
        {isLoading ? (
          <ListingGridSkeleton />
        ) : error ? (
          <div className="py-20 text-center">
            <p className="text-muted-foreground">
              Something went wrong. Please try again.
            </p>
          </div>
        ) : data && data.listings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data.listings.map((listing, i) => (
              <ListingCard key={listing.id} listing={listing} index={i} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-2xl mb-2">No stays found</p>
            <p className="text-muted-foreground">
              Try adjusting your filters or search for a different destination.
            </p>
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="mt-10 flex justify-center gap-2">
            {Array.from({ length: Math.min(data.totalPages, 5) }, (_, i) => (
              <Button
                key={i + 1}
                variant={data.page === i + 1 ? "default" : "outline"}
                size="sm"
                className="rounded-full w-10 h-10"
                onClick={() =>
                  useSearchStore.getState().setFilters({ page: i + 1 })
                }
              >
                {i + 1}
              </Button>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<ListingGridSkeleton />}>
      <SearchResults />
    </Suspense>
  );
}
