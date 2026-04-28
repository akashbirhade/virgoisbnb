"use client";

import { useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Calendar, Users, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSearchStore, useUIStore } from "@/store";
import { useDebounce } from "@/hooks/use-utils";
import { useRouter } from "next/navigation";

const CATEGORIES = [
  { id: "BEACH", label: "Beach", emoji: "🏖️" },
  { id: "MOUNTAINS", label: "Mountains", emoji: "🏔️" },
  { id: "HERITAGE", label: "Heritage", emoji: "🏛️" },
  { id: "JUNGLE", label: "Jungle", emoji: "🌴" },
  { id: "CITY", label: "City", emoji: "🏙️" },
  { id: "VILLAGE", label: "Village", emoji: "🏡" },
  { id: "LAKEFRONT", label: "Lakefront", emoji: "🌊" },
  { id: "DESERT", label: "Desert", emoji: "🏜️" },
  { id: "ISLAND", label: "Island", emoji: "🏝️" },
  { id: "COUNTRYSIDE", label: "Countryside", emoji: "🌾" },
] as const;

interface SearchBarProps {
  variant?: "hero" | "navbar";
}

export function SearchBar({ variant = "hero" }: SearchBarProps) {
  const router = useRouter();
  const { filters, setFilters } = useSearchStore();
  const { isSearchExpanded, setSearchExpanded } = useUIStore();
  const [query, setQuery] = useState(filters.query ?? "");
  const [activeTab, setActiveTab] = useState<"location" | "dates" | "guests">("location");
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  const isExpanded = variant === "hero" || isSearchExpanded;

  const handleSearch = useCallback(() => {
    setFilters({ query: debouncedQuery });
    router.push(`/search?query=${encodeURIComponent(debouncedQuery)}`);
    setSearchExpanded(false);
  }, [debouncedQuery, setFilters, router, setSearchExpanded]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
    if (e.key === "Escape") setSearchExpanded(false);
  };

  if (variant === "navbar" && !isSearchExpanded) {
    return (
      <button
        onClick={() => setSearchExpanded(true)}
        className="flex items-center gap-3 rounded-full border bg-background px-4 py-2.5 shadow-sm transition-shadow hover:shadow-md"
      >
        <span className="text-sm font-medium">Anywhere</span>
        <span className="h-5 w-px bg-border" />
        <span className="text-sm font-medium">Any week</span>
        <span className="h-5 w-px bg-border" />
        <span className="text-sm text-muted-foreground">Add guests</span>
        <div className="rounded-full bg-brand-600 p-2">
          <Search className="h-3.5 w-3.5 text-white" />
        </div>
      </button>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={variant === "navbar" ? { opacity: 0, y: -10 } : false}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className={cn(
          "w-full",
          variant === "hero" ? "max-w-3xl mx-auto" : "absolute left-0 right-0 top-full z-50 px-4 py-3"
        )}
      >
        {/* Main search container */}
        <div
          className={cn(
            "rounded-full border bg-background/95 backdrop-blur-xl shadow-xl transition-all",
            variant === "hero" && "border-white/20 bg-white/10 backdrop-blur-2xl"
          )}
        >
          <div className="flex items-center">
            {/* Location */}
            <button
              onClick={() => {
                setActiveTab("location");
                inputRef.current?.focus();
              }}
              className={cn(
                "flex-1 rounded-full px-6 py-3.5 text-left transition-colors",
                activeTab === "location" && "bg-background shadow-md"
              )}
            >
              <div className="text-xs font-semibold">Where</div>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search destinations..."
                className={cn(
                  "w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground",
                  variant === "hero" && "placeholder:text-white/60 text-white"
                )}
              />
            </button>

            <span className="h-8 w-px bg-border" />

            {/* Dates */}
            <button
              onClick={() => setActiveTab("dates")}
              className={cn(
                "flex-1 rounded-full px-6 py-3.5 text-left transition-colors hidden sm:block",
                activeTab === "dates" && "bg-background shadow-md"
              )}
            >
              <div className="text-xs font-semibold">When</div>
              <div className={cn(
                "text-sm",
                variant === "hero" ? "text-white/60" : "text-muted-foreground"
              )}>
                Add dates
              </div>
            </button>

            <span className="h-8 w-px bg-border hidden sm:block" />

            {/* Guests */}
            <div className="flex items-center gap-2 pr-2">
              <button
                onClick={() => setActiveTab("guests")}
                className={cn(
                  "rounded-full px-6 py-3.5 text-left transition-colors hidden sm:block",
                  activeTab === "guests" && "bg-background shadow-md"
                )}
              >
                <div className="text-xs font-semibold">Who</div>
                <div className={cn(
                  "text-sm",
                  variant === "hero" ? "text-white/60" : "text-muted-foreground"
                )}>
                  Add guests
                </div>
              </button>

              <Button
                onClick={handleSearch}
                size="lg"
                className="rounded-full gap-2 bg-brand-600 hover:bg-brand-700 px-6"
              >
                <Search className="h-4 w-4" />
                <span className="hidden sm:inline">Search</span>
              </Button>
            </div>
          </div>
        </div>

        {/* AI search hint */}
        {variant === "hero" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-3 flex items-center justify-center gap-1.5 text-sm text-white/70"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Try: &ldquo;Beachfront villa in Goa under ₹5,000&rdquo;
          </motion.div>
        )}

        {/* Close button for navbar variant */}
        {variant === "navbar" && (
          <button
            onClick={() => setSearchExpanded(false)}
            className="absolute -top-1 right-2 rounded-full border bg-background p-2 shadow-sm"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Category Filters ───────────────────────────────────

export function CategoryFilters() {
  const { filters, setFilters } = useSearchStore();
  const activeCategory = filters.category;

  return (
    <div className="relative">
      <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            onClick={() =>
              setFilters({
                category: activeCategory === category.id ? undefined : category.id,
              })
            }
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl px-4 py-3 text-xs font-medium whitespace-nowrap transition-all border-b-2",
              activeCategory === category.id
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30"
            )}
          >
            <span className="text-xl">{category.emoji}</span>
            <span>{category.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
