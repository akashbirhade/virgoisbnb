"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { Heart, Star, Zap, ChevronLeft, ChevronRight, BadgeCheck, Eye, Users, Bed } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatINR } from "@/types";
import { useTranslation } from "@/lib/i18n";
import type { ListingCard as ListingCardType } from "@/types";

interface ListingCardAnimatedProps {
  listing: ListingCardType;
  index?: number;
  onFavoriteToggle?: (id: string) => void;
  onHover?: (id: string | null) => void;
}

export function ListingCardAnimated({
  listing,
  index = 0,
  onFavoriteToggle,
  onHover,
}: ListingCardAnimatedProps) {
  const t = useTranslation();
  const [currentImage, setCurrentImage] = useState(0);
  const [isFavorited, setIsFavorited] = useState(listing.isFavorited ?? false);
  const [isHovered, setIsHovered] = useState(false);
  const autoPlayRef = useRef<ReturnType<typeof setInterval>>();

  const images =
    listing.images.length > 0
      ? listing.images
      : [{ url: "/placeholder-listing.jpg", cloudinaryId: "placeholder" }];

  // Auto-play image carousel on hover
  useEffect(() => {
    if (isHovered && images.length > 1) {
      autoPlayRef.current = setInterval(() => {
        setCurrentImage((prev) => (prev + 1) % images.length);
      }, 2000);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isHovered, images.length]);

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
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link
        href={`/listings/${listing.slug}`}
        className="group block"
        onMouseEnter={() => {
          setIsHovered(true);
          onHover?.(listing.id);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          onHover?.(null);
        }}
      >
        {/* Card wrapper with hover scale + shadow */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="transition-shadow duration-300 rounded-2xl group-hover:shadow-xl group-hover:shadow-black/10"
        >
          {/* Image Carousel */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0"
              >
                <Image
                  src={images[currentImage].url}
                  alt={listing.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </motion.div>
            </AnimatePresence>

            {/* Gradient overlay on hover */}
            <motion.div
              initial={false}
              animate={{ opacity: isHovered ? 1 : 0 }}
              className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 z-[1]"
            />

            {/* Quick-view overlay */}
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute bottom-3 left-3 right-3 z-[5] flex items-center justify-between"
                >
                  <div className="flex gap-3 text-white text-xs">
                    <span className="flex items-center gap-1">
                      <Bed className="h-3 w-3" />
                      {listing.bedrooms}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {listing.maxGuests}
                    </span>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-sm px-3 py-1.5 text-xs font-medium text-gray-900 shadow-md"
                  >
                    <Eye className="h-3 w-3" />
                    Quick view
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Favorite button with spring animation */}
            <motion.button
              onClick={handleFavorite}
              whileTap={{ scale: 0.75 }}
              className="absolute right-3 top-3 z-10 rounded-full p-2 transition-transform"
              aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
            >
              <motion.div
                animate={
                  isFavorited
                    ? { scale: [1, 1.4, 1] }
                    : { scale: 1 }
                }
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <Heart
                  className={cn(
                    "h-5 w-5 drop-shadow-lg transition-colors",
                    isFavorited
                      ? "fill-brand-500 text-brand-500"
                      : "fill-black/30 text-white"
                  )}
                />
              </motion.div>
            </motion.button>

            {/* Badges with pulse animation */}
            <div className="absolute left-3 top-3 z-10 flex gap-2">
              {isSuperhost && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-gray-900 shadow-sm"
                >
                  <BadgeCheck className="h-3.5 w-3.5 text-brand-600" />
                  {t("featured.superhost")}
                  {/* Pulse ring */}
                  <span className="absolute -inset-0.5 rounded-full border border-brand-400/30 animate-ping opacity-30" />
                </motion.span>
              )}
              {listing.instantBook && (
                <span className="flex items-center gap-1 rounded-full bg-brand-600/90 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                  <Zap className="h-3 w-3" />
                  {t("featured.instant")}
                </span>
              )}
            </div>

            {/* Image navigation */}
            <AnimatePresence>
              {images.length > 1 && isHovered && (
                <>
                  <motion.button
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -5 }}
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-1.5 shadow-md hover:bg-white hover:scale-110 transition-all"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </motion.button>
                  <motion.button
                    initial={{ opacity: 0, x: 5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 5 }}
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-1.5 shadow-md hover:bg-white hover:scale-110 transition-all"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </motion.button>
                </>
              )}
            </AnimatePresence>

            {/* Dots */}
            {images.length > 1 && (
              <div className="absolute bottom-3 left-1/2 z-[6] flex -translate-x-1/2 gap-1">
                {images.slice(0, 5).map((_, i) => (
                  <motion.span
                    key={i}
                    animate={{
                      width: i === currentImage ? 12 : 6,
                      backgroundColor: i === currentImage ? "#fff" : "rgba(255,255,255,0.5)",
                    }}
                    className="h-1.5 rounded-full"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="mt-3 space-y-1 px-1">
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
              <span className="text-muted-foreground text-sm"> {t("featured.night")}</span>
            </p>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
