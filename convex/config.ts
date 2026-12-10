import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc } from "./_generated/dataModel";

// Type for the config without the Convex ID
export type SiteConfig = Omit<Doc<"siteConfig">, "_id" | "_creationTime">;

export type Currency = {
  code: "USD" | "INR" | "EUR" | "GBP";
  symbol: string;
};

const DEFAULT_CONFIG: Omit<SiteConfig, "currency"> = {
  companyName: "A Glamour Shop",
  description:
    "Discover curated collections of elegant women's fashion, statement jewelry, and timeless accessories",
  themeColors: {
    primary: "#FF69B4", // Hot pink
    secondary: "#8A2BE2", // Purple
    accent: "#FFD700", // Gold
  },
  contactEmail: "hello@glamourgrove.com",
  socialLinks: {
    instagram: "https://instagram.com/glamourgrove",
    facebook: "https://facebook.com/glamourgrove",
    twitter: "https://twitter.com/glamourgrove",
  },
  features: {
    enableSearch: true,
    enableCart: true,
    enableWishlist: true,
    enableDarkMode: true,
  },
  heroSection: {
    design: "slider",
    tagline: "Elevate Your Style Journey...",
    heading: "New Spring Collection 2025",
    description:
      "Discover our latest collection of designer dresses, statement jewelry, and luxury accessories. Each piece tells a story of elegance and sophistication.",
    primaryButtonText: "Shop Collection",
    secondaryButtonText: "View Lookbook",
    showDiscount: true,
    discountAmount: "30%",
    showImage: true,
    imageUrl: "/hero.png",
    imageAlt: "Woman in elegant dress with jewelry",
  },
};

// Get the current config
export const get = query({
  args: {},
  handler: async (ctx) => {
    const configs = await ctx.db.query("siteConfig").collect();
    return configs[0] || null;
  },
});

// Initialize config if it doesn't exist
export const initialize = mutation({
  args: {},
  handler: async (ctx) => {
    const configs = await ctx.db.query("siteConfig").collect();
    if (configs.length === 0) {
      // Create initial config with default currency
      return await ctx.db.insert("siteConfig", {
        ...DEFAULT_CONFIG,
        currency: {
          code: "USD",
          symbol: "$",
        },
      });
    }
    return configs[0]._id;
  },
});

// Update the config
export const update = mutation({
  args: {
    companyName: v.optional(v.string()),
    description: v.optional(v.string()),
    currency: v.optional(
      v.object({
        code: v.union(
          v.literal("USD"),
          v.literal("INR"),
          v.literal("EUR"),
          v.literal("GBP")
        ),
        symbol: v.string(),
      })
    ),
    themeColors: v.optional(
      v.object({
        primary: v.string(),
        secondary: v.string(),
        accent: v.string(),
      })
    ),
    contactEmail: v.optional(v.string()),
    socialLinks: v.optional(
      v.object({
        facebook: v.optional(v.string()),
        twitter: v.optional(v.string()),
        instagram: v.optional(v.string()),
      })
    ),
    features: v.optional(
      v.object({
        enableSearch: v.boolean(),
        enableCart: v.boolean(),
        enableWishlist: v.boolean(),
        enableDarkMode: v.boolean(),
      })
    ),
    heroSection: v.optional(
      v.object({
        design: v.union(
          v.literal("default"),
          v.literal("modern"),
          v.literal("minimal"),
          v.literal("slider")
        ),
        tagline: v.string(),
        heading: v.string(),
        description: v.string(),
        primaryButtonText: v.string(),
        secondaryButtonText: v.string(),
        showDiscount: v.boolean(),
        discountAmount: v.string(),
        showImage: v.boolean(),
        imageUrl: v.string(),
        imageAlt: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const configs = await ctx.db.query("siteConfig").collect();
    if (configs.length === 0) {
      // Initialize first with default config including currency
      const id = await ctx.db.insert("siteConfig", {
        ...DEFAULT_CONFIG,
        currency: {
          code: "USD",
          symbol: "$",
        },
      });
      // Then update with any provided args
      await ctx.db.patch(id, args);
      return id;
    }

    // Update existing config
    const currentConfig = configs[0];
    await ctx.db.patch(currentConfig._id, args);
    return currentConfig._id;
  },
});

// Reset the config to defaults
export const reset = mutation({
  args: {},
  handler: async (ctx) => {
    const configs = await ctx.db.query("siteConfig").collect();
    if (configs.length === 0) {
      return await ctx.db.insert("siteConfig", {
        ...DEFAULT_CONFIG,
        currency: {
          code: "USD",
          symbol: "$",
        },
      });
    }
    const currentConfig = configs[0];
    await ctx.db.replace(currentConfig._id, {
      ...DEFAULT_CONFIG,
      currency: {
        code: "USD",
        symbol: "$",
      },
    });
    return currentConfig._id;
  },
});

// Update enableDarkMode for existing records
export const updateEnableDarkMode = mutation({
  args: {},
  handler: async (ctx) => {
    const configs = await ctx.db.query("siteConfig").collect();
    for (const config of configs) {
      await ctx.db.patch(config._id, {
        features: {
          ...config.features,
          enableDarkMode: true,
        },
      });
    }
  },
});
