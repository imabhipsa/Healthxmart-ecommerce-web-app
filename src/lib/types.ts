import { Id } from "@/convex/_generated/dataModel";

export interface ConvexProduct {
  _id: Id<"products">;
  _creationTime: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
}

export interface ConvexCategory {
  _id: Id<"categories">;
  _creationTime: number;
  name: string;
  description?: string;
  image?: string;
}

export interface SiteConfig {
  companyName: string;
  description: string;
  themeColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  contactEmail: string;
  currency: {
    code: "USD" | "INR" | "EUR" | "GBP";
    symbol: string;
  };
  socialLinks: {
    instagram: string;
    facebook: string;
    twitter: string;
  };
  features: {
    enableSearch: boolean;
    enableCart: boolean;
    enableWishlist: boolean;
    enableDarkMode: boolean;
  };
  heroSection: {
    design: "default" | "modern" | "minimal";
    tagline: string;
    heading: string;
    description: string;
    primaryButtonText: string;
    secondaryButtonText: string;
    showDiscount: boolean;
    discountAmount: string;
    showImage: boolean;
    imageUrl: string;
    imageAlt: string;
  };
}
