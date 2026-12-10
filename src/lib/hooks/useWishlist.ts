import { useWishlistStore } from "@/lib/store/wishlist-store";
import { useMemo } from "react";

export const useWishlist = () => {
  const { items, filters } = useWishlistStore();

  const filteredItems = useMemo(() => {
    const filtered = [...items];

    // Apply sorting
    switch (filters.sortBy) {
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "price-asc":
        filtered.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        filtered.sort((a, b) => b.price - a.price);
        break;
      case "date-added":
      default:
        filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;
    }

    return filtered;
  }, [items, filters]);

  return {
    items: filteredItems,
    isLoading: false,
    isEmpty: items.length === 0,
  };
};
