import { Id } from "@/convex/_generated/dataModel";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Product = {
  _id: Id<"products">;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  stock: number;
  createdAt?: number;
};

export interface WishlistFilters {
  sortBy: "name" | "price-asc" | "price-desc" | "date-added";
}

const defaultFilters: WishlistFilters = {
  sortBy: "date-added",
};

interface WishlistStore {
  items: Product[];
  filters: WishlistFilters;
  itemCount: number;
  addItem: (product: Product) => void;
  removeItem: (productId: Id<"products">) => void;
  setFilter: <K extends keyof WishlistFilters>(
    key: K,
    value: WishlistFilters[K]
  ) => void;
  resetFilters: () => void;
  clearWishlist: () => void;
  isInWishlist: (productId: Id<"products">) => boolean;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      filters: defaultFilters,
      itemCount: 0,
      addItem: (product) => {
        const { items } = get();
        if (items.some((item) => item._id === product._id)) {
          return;
        }
        set((state) => ({
          items: [...state.items, { ...product, createdAt: Date.now() }],
          itemCount: state.items.length + 1,
        }));
      },
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item._id !== productId),
          itemCount: state.items.length - 1,
        })),
      setFilter: (key, value) =>
        set((state) => ({
          filters: { ...state.filters, [key]: value },
        })),
      resetFilters: () => set({ filters: defaultFilters }),
      clearWishlist: () => set({ items: [], itemCount: 0 }),
      isInWishlist: (productId) => {
        const { items } = get();
        return items.some((item) => item._id === productId);
      },
    }),
    {
      name: "wishlist-storage",
    }
  )
);
