"use client";

import { use, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Star,
  Share2,
  Heart,
  MapPin,
  Users,
  Bed,
  Bath,
  BadgeCheck,
  Zap,
  ChevronLeft,
  ChevronRight,
  Wifi,
  Car,
  Tv,
  Flame,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useListing } from "@/hooks/use-queries";
import { formatINR } from "@/types";
import { getInitials, formatDate } from "@/lib/utils";

export default function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: listing, isLoading } = useListing(id);
  const [currentImage, setCurrentImage] = useState(0);

  if (isLoading) return <ListingDetailSkeleton />;
  if (!listing) return <ListingNotFound />;

  const images = listing.images ?? [];

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="container py-6 max-w-6xl">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl md:text-3xl font-semibold">{listing.title}</h1>
          <div className="mt-2 flex items-center gap-4 text-sm">
            {listing.avgRating > 0 && (
              <span className="flex items-center gap-1 font-medium">
                <Star className="h-4 w-4 fill-foreground" />
                {listing.avgRating.toFixed(1)}
                <span className="text-muted-foreground">
                  ({listing.reviewCount} review{listing.reviewCount !== 1 ? "s" : ""})
                </span>
              </span>
            )}
            {listing.host?.hostProfile?.superhost && (
              <span className="flex items-center gap-1">
                <BadgeCheck className="h-4 w-4 text-brand-600" />
                Superhost
              </span>
            )}
            <span className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {listing.city}, {listing.state}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <Button variant="ghost" size="sm" className="gap-1.5 rounded-full">
                <Share2 className="h-4 w-4" /> Share
              </Button>
              <Button variant="ghost" size="sm" className="gap-1.5 rounded-full">
                <Heart className="h-4 w-4" /> Save
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Image Gallery */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="relative mb-8 overflow-hidden rounded-2xl"
        >
          {images.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:aspect-[2/1]">
              <div className="md:col-span-2 md:row-span-2 relative aspect-[4/3] md:aspect-auto">
                <Image
                  src={images[0]?.url}
                  alt={listing.title}
                  fill
                  className="object-cover rounded-l-2xl"
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              {images.slice(1, 5).map((img: { url: string }, i: number) => (
                <div
                  key={i}
                  className="relative hidden md:block aspect-auto"
                >
                  <Image
                    src={img.url}
                    alt={`${listing.title} ${i + 2}`}
                    fill
                    className={`object-cover ${i === 1 ? "rounded-tr-2xl" : ""} ${i === 3 ? "rounded-br-2xl" : ""}`}
                    sizes="25vw"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="aspect-[2/1] bg-muted rounded-2xl flex items-center justify-center">
              <p className="text-muted-foreground">No images available</p>
            </div>
          )}
        </motion.div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left: Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Host & property info */}
            <div className="flex items-start justify-between border-b pb-8">
              <div>
                <h2 className="text-xl font-semibold">
                  {listing.propertyType.charAt(0) + listing.propertyType.slice(1).toLowerCase()} hosted by{" "}
                  {listing.host?.name}
                </h2>
                <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" /> {listing.maxGuests} guests
                  </span>
                  <span className="flex items-center gap-1">
                    <Bed className="h-4 w-4" /> {listing.bedrooms} bedroom{listing.bedrooms !== 1 ? "s" : ""}
                  </span>
                  <span className="flex items-center gap-1">
                    <Bath className="h-4 w-4" /> {listing.bathrooms} bath{listing.bathrooms !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
              <Avatar className="h-14 w-14">
                {listing.host?.image && (
                  <AvatarImage src={listing.host.image} alt={listing.host.name} />
                )}
                <AvatarFallback className="text-lg bg-brand-100 text-brand-700">
                  {listing.host?.name ? getInitials(listing.host.name) : "H"}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Features */}
            <div className="space-y-4 border-b pb-8">
              {listing.instantBook && (
                <div className="flex gap-4">
                  <Zap className="h-6 w-6 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Instant Book</h3>
                    <p className="text-sm text-muted-foreground">
                      Book immediately without waiting for host approval.
                    </p>
                  </div>
                </div>
              )}
              {listing.selfCheckIn && (
                <div className="flex gap-4">
                  <Flame className="h-6 w-6 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Self check-in</h3>
                    <p className="text-sm text-muted-foreground">
                      Check yourself in with the lockbox.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="border-b pb-8">
              <h3 className="text-lg font-semibold mb-3">About this place</h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Amenities */}
            {listing.amenities?.length > 0 && (
              <div className="border-b pb-8">
                <h3 className="text-lg font-semibold mb-4">Amenities</h3>
                <div className="grid grid-cols-2 gap-3">
                  {listing.amenities.map((amenity: { id: string; name: string }) => (
                    <div
                      key={amenity.id}
                      className="flex items-center gap-3 text-sm"
                    >
                      <Wifi className="h-5 w-5 text-muted-foreground" />
                      {amenity.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            {listing.reviews?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Star className="h-5 w-5 fill-foreground" />
                  {listing.avgRating.toFixed(1)} · {listing.reviewCount} reviews
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {listing.reviews.map(
                    (review: {
                      id: string;
                      comment: string;
                      rating: number;
                      createdAt: string;
                      guest: { id: string; name: string; image?: string };
                    }) => (
                      <div key={review.id} className="space-y-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            {review.guest.image && (
                              <AvatarImage src={review.guest.image} />
                            )}
                            <AvatarFallback className="text-xs">
                              {getInitials(review.guest.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{review.guest.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(review.createdAt)}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {review.comment}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border bg-card p-6 shadow-lg">
              <div className="mb-4 flex items-baseline gap-1">
                <span className="text-2xl font-semibold">
                  {formatINR(listing.pricePerNightInr / 100)}
                </span>
                <span className="text-muted-foreground">night</span>
              </div>

              {/* Date picker placeholder */}
              <div className="mb-4 rounded-xl border">
                <div className="grid grid-cols-2 border-b">
                  <div className="p-3 border-r">
                    <div className="text-[10px] font-semibold uppercase">Check-in</div>
                    <div className="text-sm text-muted-foreground">Add date</div>
                  </div>
                  <div className="p-3">
                    <div className="text-[10px] font-semibold uppercase">Checkout</div>
                    <div className="text-sm text-muted-foreground">Add date</div>
                  </div>
                </div>
                <div className="p-3">
                  <div className="text-[10px] font-semibold uppercase">Guests</div>
                  <div className="text-sm text-muted-foreground">1 guest</div>
                </div>
              </div>

              <Button size="lg" className="w-full rounded-xl text-base">
                {listing.instantBook ? "Book Now" : "Reserve"}
              </Button>

              <p className="mt-3 text-center text-sm text-muted-foreground">
                You won&apos;t be charged yet
              </p>

              {/* Price breakdown */}
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground underline">
                    {formatINR(listing.pricePerNightInr / 100)} × 1 night
                  </span>
                  <span>{formatINR(listing.pricePerNightInr / 100)}</span>
                </div>
                {listing.cleaningFeeInr > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground underline">Cleaning fee</span>
                    <span>{formatINR(listing.cleaningFeeInr / 100)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground underline">Service fee</span>
                  <span>{formatINR(Math.round(listing.pricePerNightInr * 0.14) / 100)}</span>
                </div>
                <div className="flex justify-between border-t pt-3 font-semibold">
                  <span>Total before taxes</span>
                  <span>
                    {formatINR(
                      (listing.pricePerNightInr +
                        listing.cleaningFeeInr +
                        Math.round(listing.pricePerNightInr * 0.14)) / 100
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ListingDetailSkeleton() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-6 max-w-6xl">
        <Skeleton className="h-8 w-96 mb-2" />
        <Skeleton className="h-4 w-64 mb-6" />
        <Skeleton className="w-full aspect-[2/1] rounded-2xl mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div>
            <Skeleton className="h-80 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ListingNotFound() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-20 text-center">
        <h1 className="text-3xl font-bold mb-2">Listing not found</h1>
        <p className="text-muted-foreground">
          This property may have been removed or is temporarily unavailable.
        </p>
      </div>
    </div>
  );
}
