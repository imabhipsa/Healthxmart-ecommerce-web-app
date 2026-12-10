import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  products: defineTable({
    name: v.string(),
    description: v.string(),
    price: v.number(),
    salePrice: v.optional(v.number()), // Sale price for discounts
    category: v.string(),
    image: v.string(),
    additionalImages: v.optional(v.array(v.string())), // Additional product images
    colors: v.optional(v.array(v.object({
      name: v.string(),
      value: v.optional(v.string()), // Hex color code or CSS color name
    }))), // Available color variants
    sizes: v.optional(v.array(v.string())), // Available sizes (S, M, L, XL, etc.)
    tags: v.optional(v.array(v.string())), // Product tags for filtering
    stock: v.number(),
    createdAt: v.optional(v.number()),
    updatedAt: v.optional(v.number()),
  }),

  categories: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    image: v.optional(v.string()),
  }),

  addresses: defineTable({
    userId: v.string(),
    name: v.string(),
    addressLine1: v.string(),
    addressLine2: v.optional(v.string()),
    city: v.string(),
    state: v.string(),
    postalCode: v.string(),
    country: v.string(),
    phone: v.string(),
    isDefault: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_default", ["userId", "isDefault"]),

  cart: defineTable({
    userId: v.string(),
    productId: v.id("products"),
    quantity: v.number(),
  }).index("by_user", ["userId"]),

  siteConfig: defineTable({
    companyName: v.string(),
    description: v.string(),
    themeColors: v.object({
      primary: v.string(),
      secondary: v.string(),
      accent: v.string(),
    }),
    contactEmail: v.string(),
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
    socialLinks: v.object({
      facebook: v.optional(v.string()),
      twitter: v.optional(v.string()),
      instagram: v.optional(v.string()),
    }),
    features: v.object({
      enableSearch: v.boolean(),
      enableCart: v.boolean(),
      enableWishlist: v.boolean(),
      enableDarkMode: v.boolean(),
    }),
    heroSection: v.object({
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
    }),
  }),

  users: defineTable({
    userId: v.string(),
    email: v.string(),
    name: v.string(),
    pictureUrl: v.optional(v.string()),
    role: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_role", ["role"]),

  cartItems: defineTable({
    userId: v.string(),
    productId: v.id("products"),
    quantity: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_product", ["userId", "productId"]),

  wishlistItems: defineTable({
    userId: v.string(),
    productId: v.id("products"),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_product", ["userId", "productId"]),

  orders: defineTable({
    userId: v.optional(v.string()), // Make userId optional for guest orders
    addressId: v.optional(v.id("addresses")), // Make addressId optional for guest orders
    // Guest address fields (used when user is not authenticated)
    guestAddress: v.optional(v.object({
      name: v.string(),
      addressLine1: v.string(),
      addressLine2: v.optional(v.string()),
      city: v.string(),
      state: v.string(),
      postalCode: v.string(),
      country: v.string(),
      phone: v.string(),
    })),
    // Guest contact info
    guestEmail: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    totalAmount: v.number(),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed"),
      v.literal("refund_pending")
    ),
    paymentMethod: v.string(),
    shippingMethod: v.string(),
    shippingCost: v.number(),
    tax: v.number(),
    discount: v.optional(v.number()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_user_and_status", ["userId", "status"])
    .index("by_created", ["createdAt"])
    .index("by_guest_email", ["guestEmail"]),

  orderItems: defineTable({
    orderId: v.id("orders"),
    productId: v.id("products"),
    quantity: v.number(),
    priceAtTime: v.number(),
    totalPrice: v.number(),
    createdAt: v.number(),
  })
    .index("by_order", ["orderId"])
    .index("by_product", ["productId"]),
});
