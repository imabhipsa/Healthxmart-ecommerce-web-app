export interface Category {
  _id: string; // Use Id<"categories"> if Convex types are available
  name: string;
  description?: string;
  image?: string;
  productCount?: number;
}
