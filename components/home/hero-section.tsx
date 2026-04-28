"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { MapPin, Star, Sparkles, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSearchStore, useUIStore } from "@/store";
import { useDebounce } from "@/hooks/use-utils";
import { useTranslation } from "@/lib/i18n";
import { useRouter } from "next/navigation";

// ─── Hero Background Images ─────────────────────────────

const HERO_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=2832",
    alt: "Taj Mahal at sunrise",
    label: "Agra, Uttar Pradesh",
  },
  {
    src: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=2832",
    alt: "Jaipur Heritage Palace",
    label: "Jaipur, Rajasthan",
  },
  {
    src: "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?q=80&w=2832",
    alt: "Kerala Backwaters",
    label: "Alleppey, Kerala",
  },
  {
    src: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=2832",
    alt: "Goan Beach Sunset",
    label: "Goa",
  },
  {
    src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2832",
    alt: "Himalayan Mountains",
    label: "Manali, Himachal Pradesh",
  },
];

const QUICK_DESTINATIONS = [
  "Goa", "Manali", "Jaipur", "Kerala", "Rishikesh", "Udaipur", "Ooty", "Shimla",
];

// ─── Component ──────────────────────────────────────────

export function HeroSection() {
  const t = useTranslation();
  const router = useRouter();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 200]);
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);
  const scale = useTransform(scrollY, [0, 400], [1, 1.1]);

  const [currentImage, setCurrentImage] = useState(0);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);
  const { setFilters } = useSearchStore();

  // Auto-rotate hero images
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = useCallback(() => {
    if (!debouncedQuery.trim()) return;
    setFilters({ query: debouncedQuery });
    router.push(`/search?query=${encodeURIComponent(debouncedQuery)}`);
  }, [debouncedQuery, setFilters, router]);

  return (
    <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
      {/* Rotating Background Images */}
      <motion.div style={{ y, scale }} className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentImage}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <Image
              src={HERO_IMAGES[currentImage].src}
              alt={HERO_IMAGES[currentImage].alt}
              fill
              className="object-cover"
              priority={currentImage === 0}
              sizes="100vw"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
      </motion.div>

      {/* Image indicator dots */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {HERO_IMAGES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentImage(i)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-500",
              i === currentImage ? "w-8 bg-white" : "w-1.5 bg-white/40 hover:bg-white/60"
            )}
            aria-label={`Go to image ${i + 1}`}
          />
        ))}
      </div>

      {/* Current location label */}
      <motion.div
        key={`label-${currentImage}`}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-24 right-8 z-20 hidden lg:flex items-center gap-2 text-white/70 text-sm"
      >
        <MapPin className="h-3.5 w-3.5" />
        {HERO_IMAGES[currentImage].label}
      </motion.div>

      {/* Floating elements */}
      <motion.div
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-[8%] top-[22%] hidden lg:block z-10"
      >
        <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 text-white/90 text-sm shadow-2xl">
          <span className="flex items-center gap-2">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            4.9 · Superhost in Goa
          </span>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute right-[6%] top-[28%] hidden lg:block z-10"
      >
        <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 text-white/90 text-sm shadow-2xl">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-400" />
            Munnar, Kerala
          </span>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute left-[12%] bottom-[28%] hidden lg:block z-10"
      >
        <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 text-white/90 text-sm shadow-2xl">
          ₹2,500/night · Heritage Haveli
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        className="absolute right-[10%] bottom-[32%] hidden xl:block z-10"
      >
        <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 text-white/90 text-sm shadow-2xl">
          <span className="flex items-center gap-2">
            🏔️ 1,850+ mountain stays
          </span>
        </div>
      </motion.div>

      {/* Main Content */}
      <motion.div
        style={{ opacity }}
        className="relative z-10 w-full max-w-5xl mx-auto px-4 text-center"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 px-5 py-2 text-sm text-white/90">
            <Sparkles className="h-3.5 w-3.5 text-yellow-400" />
            {t("hero.badge")}
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-7xl font-bold text-white tracking-tight mb-6 leading-[1.1]"
        >
          {t("hero.title.line1")}
          <br />
          <span className="bg-gradient-to-r from-brand-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
            {t("hero.title.line2")}
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed"
        >
          {t("hero.subtitle")}
        </motion.p>

        {/* Animated Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <motion.div
            animate={{
              width: isSearchFocused ? "100%" : "90%",
              boxShadow: isSearchFocused
                ? "0 25px 60px rgba(0,0,0,0.3)"
                : "0 10px 30px rgba(0,0,0,0.15)",
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="mx-auto rounded-full border border-white/20 bg-white/10 backdrop-blur-2xl overflow-hidden"
          >
            <div className="flex items-center">
              {/* Where */}
              <button
                onClick={() => {
                  setIsSearchFocused(true);
                  inputRef.current?.focus();
                }}
                className="flex-1 rounded-full px-6 py-4 text-left transition-colors"
              >
                <div className="text-[10px] uppercase tracking-wider font-semibold text-white/60">
                  {t("hero.search.where")}
                </div>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch();
                  }}
                  placeholder={t("hero.search.where.placeholder")}
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/50"
                />
              </button>

              <span className="h-8 w-px bg-white/20" />

              {/* When */}
              <button className="flex-1 rounded-full px-6 py-4 text-left hidden sm:block">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-white/60">
                  {t("hero.search.when")}
                </div>
                <div className="text-sm text-white/50">{t("hero.search.when.placeholder")}</div>
              </button>

              <span className="h-8 w-px bg-white/20 hidden sm:block" />

              {/* Who */}
              <div className="flex items-center gap-2 pr-2">
                <button className="rounded-full px-6 py-4 text-left hidden sm:block">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-white/60">
                    {t("hero.search.who")}
                  </div>
                  <div className="text-sm text-white/50">{t("hero.search.who.placeholder")}</div>
                </button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSearch}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-3 text-white font-medium shadow-lg shadow-brand-600/30 transition-shadow hover:shadow-xl hover:shadow-brand-600/40"
                >
                  <Search className="h-4 w-4" />
                  <span className="hidden sm:inline">{t("hero.search.button")}</span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* AI hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-3 flex items-center justify-center gap-1.5 text-sm text-white/60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t("hero.search.ai_hint")}
          </motion.div>
        </motion.div>

        {/* Destination pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="mt-10 flex flex-wrap justify-center gap-2.5"
        >
          {QUICK_DESTINATIONS.map((city, i) => (
            <motion.div
              key={city}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.3 + i * 0.05 }}
            >
              <Link
                href={`/search?city=${city}`}
                className="group inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2 text-sm text-white/90 transition-all hover:bg-white/20 hover:scale-105 hover:border-white/30"
              >
                <MapPin className="h-3 w-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                {city}
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <div className="h-10 w-6 rounded-full border-2 border-white/30 flex items-start justify-center pt-2">
          <motion.div
            animate={{ y: [0, 12, 0], opacity: [1, 0, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="h-2 w-1 rounded-full bg-white/70"
          />
        </div>
      </motion.div>
    </section>
  );
}
