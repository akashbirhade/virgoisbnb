"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Star, Zap, ChevronLeft, ChevronRight, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatINR } from "@/types";
import type { ListingCard as ListingCardType } from "@/types";

interface ListingCardProps {
  listing: ListingCardType;
  index?: number;
  onFavoriteToggle?: (id: string) => void;
}

export function ListingCard({ listing, index = 0, onFavoriteToggle }: ListingCardProps) {
  const [currentImage, setCurrentImage] = useState(0);
  const [isFavorited, setIsFavorited] = useState(listing.isFavorited ?? false);
  const [isHovered, setIsHovered] = useState(false);

  const images = listing.images.length > 0
    ? listing.images
    : [{ url: "/placeholder-listing.jpg", cloudinaryId: "placeholder" }];

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorited(!isFavorited);
    onFavoriteToggle?.(listing.id);
  };

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImage((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImage((prev) => (prev - 1 + images.length) % images.length);
  };

  const isSuperhost = listing.host?.hostProfile?.superhost;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/listings/${listing.slug}`} className="group block">
        <div
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Image Carousel */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
            <Image
              src={images[currentImage].url}
              alt={listing.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />

            {/* Glassmorphism overlay on hover */}
            <div
              className={cn(
                "absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent transition-opacity duration-300",
                isHovered ? "opacity-100" : "opacity-0"
              )}
            />

            {/* Favorite button */}
            <button
              onClick={handleFavorite}
              className="absolute right-3 top-3 z-10 rounded-full p-2 transition-transform hover:scale-110"
              aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
            >
              <Heart
                className={cn(
                  "h-5 w-5 drop-shadow-md transition-colors",
                  isFavorited
                    ? "fill-brand-500 text-brand-500"
                    : "fill-black/30 text-white"
                )}
              />
            </button>

            {/* Badges */}
            <div className="absolute left-3 top-3 z-10 flex gap-2">
              {isSuperhost && (
                <span className="flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-gray-900 shadow-sm">
                  <BadgeCheck className="h-3.5 w-3.5 text-brand-600" />
                  Superhost
                </span>
              )}
              {listing.instantBook && (
                <span className="flex items-center gap-1 rounded-full bg-brand-600/90 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                  <Zap className="h-3 w-3" />
                  Instant
                </span>
              )}
            </div>

            {/* Image navigation */}
            {images.length > 1 && isHovered && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-1.5 shadow-md transition-opacity hover:bg-white"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-1.5 shadow-md transition-opacity hover:bg-white"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            {/* Image dots */}
            {images.length > 1 && (
              <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1">
                {images.slice(0, 5).map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-all",
                      i === currentImage
                        ? "bg-white w-3"
                        : "bg-white/60"
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="mt-3 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-foreground line-clamp-1">
                {listing.city}, {listing.state}
              </h3>
              {listing.avgRating > 0 && (
                <div className="flex items-center gap-1 shrink-0">
                  <Star className="h-3.5 w-3.5 fill-foreground text-foreground" />
                  <span className="text-sm font-medium">
                    {listing.avgRating.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
            <p className="text-sm text-muted-foreground line-clamp-1">
              {listing.title}
            </p>
            <p className="text-sm text-muted-foreground">
              {listing.bedrooms} bed{listing.bedrooms !== 1 ? "s" : ""} · {listing.maxGuests} guest{listing.maxGuests !== 1 ? "s" : ""}
            </p>
            <p className="pt-1">
              <span className="font-semibold">{formatINR(listing.pricePerNightInr / 100)}</span>
              <span className="text-muted-foreground text-sm"> night</span>
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
