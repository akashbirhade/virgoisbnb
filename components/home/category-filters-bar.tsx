"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useSearchStore } from "@/store";
import { useTranslation } from "@/lib/i18n";

// ─── Category Data ──────────────────────────────────────

const CATEGORIES = [
  { id: "BEACH", emoji: "🏖️", key: "cat.beaches" as const, color: "from-cyan-400 to-blue-500" },
  { id: "MOUNTAINS", emoji: "🏔️", key: "cat.mountains" as const, color: "from-emerald-400 to-teal-600" },
  { id: "HERITAGE", emoji: "🏯", key: "cat.heritage" as const, color: "from-amber-400 to-orange-600" },
  { id: "JUNGLE", emoji: "🌿", key: "cat.jungle" as const, color: "from-green-400 to-emerald-600" },
  { id: "DESERT", emoji: "🕌", key: "cat.desert" as const, color: "from-yellow-400 to-amber-600" },
  { id: "VILLAGE", emoji: "🌾", key: "cat.village" as const, color: "from-lime-400 to-green-600" },
  { id: "CITY", emoji: "🏙️", key: "cat.city" as const, color: "from-violet-400 to-purple-600" },
  { id: "PILGRIMAGE", emoji: "🛕", key: "cat.pilgrimage" as const, color: "from-rose-400 to-pink-600" },
];

// ─── Component ──────────────────────────────────────────

export function CategoryFiltersBar() {
  const t = useTranslation();
  const { filters, setFilters } = useSearchStore();
  const activeCategory = filters.category;
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <section className="sticky top-16 md:top-20 z-30 bg-background/80 backdrop-blur-xl border-b">
      <div className="container py-3">
        <div
          ref={scrollRef}
          className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;

            return (
              <button
                key={category.id}
                onClick={() =>
                  setFilters({
                    category: isActive ? undefined : category.id,
                  })
                }
                className="relative flex flex-col items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-medium whitespace-nowrap transition-all group shrink-0"
              >
                {/* Emoji icon */}
                <motion.span
                  className="text-2xl"
                  animate={isActive ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  {category.emoji}
                </motion.span>

                {/* Label */}
                <span
                  className={cn(
                    "transition-colors",
                    isActive ? "text-foreground font-semibold" : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {t(category.key)}
                </span>

                {/* Animated underline */}
                <motion.div
                  className={cn(
                    "absolute -bottom-3 left-2 right-2 h-0.5 rounded-full",
                    isActive ? "bg-foreground" : "bg-transparent"
                  )}
                  layoutId="category-underline"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  style={{ opacity: isActive ? 1 : 0 }}
                />

                {/* Hover underline */}
                {!isActive && (
                  <div className="absolute -bottom-3 left-2 right-2 h-0.5 rounded-full bg-muted-foreground/30 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
