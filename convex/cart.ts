import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get cart items for the authenticated user
export const getCartItems = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }

    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect();

    // Fetch product details for each cart item
    const itemsWithDetails = await Promise.all(
      cartItems.map(async (item) => {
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

// Add item to cart
export const addToCart = mutation({
  args: { productId: v.id("products"), quantity: v.number() },
  handler: async (ctx, { productId, quantity }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, this will be handled in the frontend localStorage
      // We can either throw an error or just return null
      return null;
    }

    // Check if the item is already in the cart
    const existingItem = await ctx.db
      .query("cartItems")
      .withIndex("by_user_and_product", (q) =>
        q.eq("userId", identity.subject).eq("productId", productId)
      )
      .first();

    if (existingItem) {
      // Update quantity if item exists
      return await ctx.db.patch(existingItem._id, {
        quantity: existingItem.quantity + quantity,
        updatedAt: Date.now(),
      });
    }

    // Add new item if it doesn't exist
    return await ctx.db.insert("cartItems", {
      userId: identity.subject,
      productId,
      quantity,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

// Remove item from cart
export const removeFromCart = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, { productId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, this will be handled in the frontend localStorage
      return null;
    }

    const item = await ctx.db
      .query("cartItems")
      .withIndex("by_user_and_product", (q) =>
        q.eq("userId", identity.subject).eq("productId", productId)
      )
      .first();

    if (item) {
      await ctx.db.delete(item._id);
    }
  },
});

// Update cart item quantity
export const updateCartQuantity = mutation({
  args: { productId: v.id("products"), quantity: v.number() },
  handler: async (ctx, { productId, quantity }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, this will be handled in the frontend localStorage
      return null;
    }

    const item = await ctx.db
      .query("cartItems")
      .withIndex("by_user_and_product", (q) =>
        q.eq("userId", identity.subject).eq("productId", productId)
      )
      .first();

    if (!item) {
      throw new Error("Item not found in cart");
    }

    if (quantity <= 0) {
      await ctx.db.delete(item._id);
    } else {
      await ctx.db.patch(item._id, {
        quantity,
        updatedAt: Date.now(),
      });
    }
  },
});

export const clearCart = mutation({
  args: {},
  async handler(ctx) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, this will be handled in the frontend localStorage
      return null;
    }

    const userId = identity.subject;

    // Find all cart items for the user
    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    // Delete each cart item
    for (const item of cartItems) {
      await ctx.db.delete(item._id);
    }
  },
});
