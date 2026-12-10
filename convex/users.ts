import {
  mutation,
  query,
  internalMutation,
  QueryCtx,
} from "./_generated/server";
import { v } from "convex/values";
import { Doc } from "./_generated/dataModel";

// Define user roles
export const UserRole = {
  ADMIN: "admin",
  CUSTOMER: "customer",
} as const;

type UserRole = (typeof UserRole)[keyof typeof UserRole];

// Helper to get current user or throw error
export async function getCurrentUserOrThrow(
  ctx: QueryCtx
): Promise<Doc<"users">> {
  const user = await getCurrentUser(ctx);
  if (!user) throw new Error("Not authenticated");
  return user;
}

// Helper to get current user
export async function getCurrentUser(
  ctx: QueryCtx
): Promise<Doc<"users"> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;

  return await ctx.db
    .query("users")
    .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
    .first();
}

// Helper to check if user is admin
export async function isAdmin(ctx: QueryCtx): Promise<boolean> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return false;

  const user = await ctx.db
    .query("users")
    .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
    .unique();

  return user?.role === "admin";
}

// Helper to require admin role
export async function requireAdmin(ctx: QueryCtx): Promise<Doc<"users">> {
  const user = await getCurrentUserOrThrow(ctx);
  if (user.role !== UserRole.ADMIN) {
    throw new Error("Unauthorized: Admin access required");
  }
  return user;
}

// Store or update user information
export const store = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Called storeUser without authentication present");
    }

    // Check if we've already stored this user
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();

    const userData = {
      userId: identity.subject,
      name: identity.name ?? "",
      email: identity.email ?? "",
      // Additional fields from Clerk identity
      pictureUrl: identity.pictureUrl ?? "",
      // You can add more fields from identity as needed
      updatedAt: Date.now(),
    };

    console.log("Storing user data:", { identity, userData, existing: !!user });

    if (user !== null) {
      // Update existing user but preserve their role
      await ctx.db.patch(user._id, userData);
      return user._id;
    }

    // If it's a new user, set default role as customer
    return await ctx.db.insert("users", {
      ...userData,
      role: UserRole.CUSTOMER, // Default role for new users
      createdAt: Date.now(),
    });
  },
});

// Get current user
export const get = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

// Get user by ID
export const getById = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
  },
});

// Update user role (admin only)
export const updateRole = mutation({
  args: {
    userId: v.string(),
    role: v.union(v.literal(UserRole.ADMIN), v.literal(UserRole.CUSTOMER)),
  },
  handler: async (ctx, args) => {
    // Ensure current user is admin
    await requireAdmin(ctx);

    const targetUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!targetUser) {
      throw new Error("User not found");
    }

    await ctx.db.patch(targetUser._id, {
      role: args.role,
      updatedAt: Date.now(),
    });

    return await ctx.db.get(targetUser._id);
  },
});

// Get all admins
export const getAdmins = query({
  args: {},
  handler: async (ctx) => {
    // Only admins can list other admins
    await requireAdmin(ctx);

    return await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", UserRole.ADMIN))
      .collect();
  },
});

// Internal mutation for Clerk webhook to delete user
export const deleteUser = internalMutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (user) {
      await ctx.db.delete(user._id);
    }
  },
});

// Update user profile
export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    // Add more optional fields as needed
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserOrThrow(ctx);

    await ctx.db.patch(user._id, {
      ...args,
      updatedAt: Date.now(),
    });

    return await ctx.db.get(user._id);
  },
});

// Get all users (admin only)
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    // Only admins can list all users
    await requireAdmin(ctx);

    return await ctx.db.query("users").collect();
  },
});
