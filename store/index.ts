import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SearchFilters } from "@/types";

// ─── Search Store ───────────────────────────────────────

interface SearchState {
  filters: SearchFilters;
  isMapView: boolean;
  setFilters: (filters: Partial<SearchFilters>) => void;
  resetFilters: () => void;
  toggleMapView: () => void;
}

const defaultFilters: SearchFilters = {
  page: 1,
  limit: 20,
  sortBy: "newest",
};

export const useSearchStore = create<SearchState>()((set) => ({
  filters: defaultFilters,
  isMapView: false,
  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters, page: 1 },
    })),
  resetFilters: () => set({ filters: defaultFilters }),
  toggleMapView: () => set((state) => ({ isMapView: !state.isMapView })),
}));

// ─── UI Store ───────────────────────────────────────────

interface UIState {
  isMobileMenuOpen: boolean;
  isSearchExpanded: boolean;
  isLoginModalOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  setSearchExpanded: (expanded: boolean) => void;
  setLoginModalOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  isMobileMenuOpen: false,
  isSearchExpanded: false,
  isLoginModalOpen: false,
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  setSearchExpanded: (expanded) => set({ isSearchExpanded: expanded }),
  setLoginModalOpen: (open) => set({ isLoginModalOpen: open }),
}));

// ─── Booking Store ──────────────────────────────────────

interface BookingState {
  checkIn: Date | null;
  checkOut: Date | null;
  guests: number;
  setCheckIn: (date: Date | null) => void;
  setCheckOut: (date: Date | null) => void;
  setGuests: (guests: number) => void;
  reset: () => void;
}

export const useBookingStore = create<BookingState>()((set) => ({
  checkIn: null,
  checkOut: null,
  guests: 1,
  setCheckIn: (date) => set({ checkIn: date }),
  setCheckOut: (date) => set({ checkOut: date }),
  setGuests: (guests) => set({ guests }),
  reset: () => set({ checkIn: null, checkOut: null, guests: 1 }),
}));

// ─── Favorites Store (persisted) ────────────────────────

interface FavoritesState {
  favoriteIds: Set<string>;
  toggleFavorite: (listingId: string) => void;
  isFavorited: (listingId: string) => boolean;
  setFavorites: (ids: string[]) => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteIds: new Set<string>(),
      toggleFavorite: (listingId) =>
        set((state) => {
          const next = new Set(state.favoriteIds);
          if (next.has(listingId)) {
            next.delete(listingId);
          } else {
            next.add(listingId);
          }
          return { favoriteIds: next };
        }),
      isFavorited: (listingId) => get().favoriteIds.has(listingId),
      setFavorites: (ids) => set({ favoriteIds: new Set(ids) }),
    }),
    {
      name: "staydesi-favorites",
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name);
          if (!str) return null;
          const parsed = JSON.parse(str);
          return {
            ...parsed,
            state: {
              ...parsed.state,
              favoriteIds: new Set(parsed.state.favoriteIds || []),
            },
          };
        },
        setItem: (name, value) => {
          const serialized = {
            ...value,
            state: {
              ...value.state,
              favoriteIds: Array.from(value.state.favoriteIds),
            },
          };
          localStorage.setItem(name, JSON.stringify(serialized));
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);

// ─── Notification Store ─────────────────────────────────

interface NotificationState {
  unreadCount: number;
  setUnreadCount: (count: number) => void;
  decrementUnread: () => void;
}

export const useNotificationStore = create<NotificationState>()((set) => ({
  unreadCount: 0,
  setUnreadCount: (count) => set({ unreadCount: count }),
  decrementUnread: () =>
    set((state) => ({ unreadCount: Math.max(0, state.unreadCount - 1) })),
}));
