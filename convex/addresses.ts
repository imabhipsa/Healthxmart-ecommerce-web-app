import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, return empty array as addresses are stored in frontend
      return [];
    }

    const addresses = await ctx.db
      .query("addresses")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect();

    return addresses;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    addressLine1: v.string(),
    addressLine2: v.optional(v.string()),
    city: v.string(),
    state: v.string(),
    postalCode: v.string(),
    country: v.string(),
    phone: v.string(),
    isDefault: v.boolean(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, this will be handled in the frontend localStorage
      return null;
    }

    // If this is set as default, unset any existing default
    if (args.isDefault) {
      const existingDefault = await ctx.db
        .query("addresses")
        .withIndex("by_user_and_default", (q) =>
          q.eq("userId", identity.subject).eq("isDefault", true)
        )
        .first();

      if (existingDefault) {
        await ctx.db.patch(existingDefault._id, { isDefault: false });
      }
    }

    const address = await ctx.db.insert("addresses", {
      ...args,
      userId: identity.subject,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return address;
  },
});

export const update = mutation({
  args: {
    id: v.id("addresses"),
    name: v.string(),
    addressLine1: v.string(),
    addressLine2: v.optional(v.string()),
    city: v.string(),
    state: v.string(),
    postalCode: v.string(),
    country: v.string(),
    phone: v.string(),
    isDefault: v.boolean(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, this will be handled in the frontend localStorage
      return null;
    }

    const { id, ...updateData } = args;

    // If this is set as default, unset any existing default
    if (updateData.isDefault) {
      const existingDefault = await ctx.db
        .query("addresses")
        .withIndex("by_user_and_default", (q) =>
          q.eq("userId", identity.subject).eq("isDefault", true)
        )
        .first();

      if (existingDefault && existingDefault._id !== id) {
        await ctx.db.patch(existingDefault._id, { isDefault: false });
      }
    }

    const address = await ctx.db.patch(id, {
      ...updateData,
      updatedAt: Date.now(),
    });

    return address;
  },
});

export const remove = mutation({
  args: { id: v.id("addresses") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, this will be handled in the frontend localStorage
      return null;
    }

    await ctx.db.delete(args.id);
  },
});

export const setDefault = mutation({
  args: { id: v.id("addresses") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, this will be handled in the frontend localStorage
      return null;
    }

    // Unset any existing default
    const existingDefault = await ctx.db
      .query("addresses")
      .withIndex("by_user_and_default", (q) =>
        q.eq("userId", identity.subject).eq("isDefault", true)
      )
      .first();

    if (existingDefault) {
      await ctx.db.patch(existingDefault._id, { isDefault: false });
    }

    // Set new default
    await ctx.db.patch(args.id, { isDefault: true });
  },
});

// Validate guest address for checkout
export const validateGuestAddress = mutation({
  args: {
    name: v.string(),
    addressLine1: v.string(),
    addressLine2: v.optional(v.string()),
    city: v.string(),
    state: v.string(),
    postalCode: v.string(),
    country: v.string(),
    phone: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    // This function validates guest address data
    // No authentication required for guest checkout
    
    // Basic validation (you can add more comprehensive validation here)
    if (!args.name || args.name.trim().length < 2) {
      throw new Error("Name must be at least 2 characters long");
    }
    
    if (!args.addressLine1 || args.addressLine1.trim().length < 5) {
      throw new Error("Address line 1 must be at least 5 characters long");
    }
    
    if (!args.city || args.city.trim().length < 2) {
      throw new Error("City must be at least 2 characters long");
    }
    
    if (!args.state || args.state.trim().length < 2) {
      throw new Error("State must be at least 2 characters long");
    }
    
    if (!args.postalCode || args.postalCode.trim().length < 3) {
      throw new Error("Postal code must be at least 3 characters long");
    }
    
    if (!args.phone || args.phone.trim().length < 10) {
      throw new Error("Phone number must be at least 10 digits long");
    }
    
    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!args.email || !emailRegex.test(args.email)) {
      throw new Error("Please provide a valid email address");
    }
    
    return { success: true, message: "Address validation successful" };
  },
});
