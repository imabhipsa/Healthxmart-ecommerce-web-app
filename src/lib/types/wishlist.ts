import { Id } from "@/convex/_generated/dataModel";

export interface WishlistItem {
  _id: Id<"products">;
  name: string;
  description: string;
  price: number;
  image?: string;
  createdAt: number;
}

export interface WishlistFilters {
  sortBy: "name" | "price-asc" | "price-desc" | "date-added";
  priceRange?: {
    min: number;
    max: number;
  };
}
