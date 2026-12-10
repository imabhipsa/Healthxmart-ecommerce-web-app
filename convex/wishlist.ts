import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const addToWishlist = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, { productId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated call to addToWishlist");
    }

    // Check if the item is already in the wishlist
    const existingItem = await ctx.db
      .query("wishlistItems")
      .withIndex("by_user_and_product", (q) =>
        q.eq("userId", identity.subject).eq("productId", productId)
      )
      .first();

    if (existingItem) {
      return existingItem._id;
    }

    // Add new item if it doesn't exist
    return await ctx.db.insert("wishlistItems", {
      userId: identity.subject,
      productId,
      createdAt: Date.now(),
    });
  },
});

export const removeFromWishlist = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, { productId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated call to removeFromWishlist");
    }

    const item = await ctx.db
      .query("wishlistItems")
      .withIndex("by_user_and_product", (q) =>
        q.eq("userId", identity.subject).eq("productId", productId)
      )
      .first();

    if (item) {
      await ctx.db.delete(item._id);
    }
  },
});

export const getWishlistItems = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }

    const wishlistItems = await ctx.db
      .query("wishlistItems")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect();

    // Fetch product details for each wishlist item
    const itemsWithDetails = await Promise.all(
      wishlistItems.map(async (item) => {
        const product = await ctx.db
          .query("products")
          .filter((q) => q.eq(q.field("_id"), item.productId))
          .first();
        return {
          ...item,
          product,
        };
      })
    );

    return itemsWithDetails;
  },
});
