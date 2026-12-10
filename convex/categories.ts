import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all categories with product count
export const getAll = query({
  args: { sortBy: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const q = ctx.db.query("categories");
    const categories = await q.collect();

    // Attach productCount to each category
    const categoriesWithCounts = await Promise.all(
      categories.map(async (cat) => {
        const count = await ctx.db
          .query("products")
          .filter((q) => q.eq(q.field("category"), cat._id))
          .collect()
          .then((products) => products.length);
        return { ...cat, productCount: count };
      })
    );

    if (args.sortBy === "name-desc") {
      categoriesWithCounts.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      categoriesWithCounts.sort((a, b) => a.name.localeCompare(b.name));
    }
    return categoriesWithCounts;
  },
});

// Get featured categories (limited to 8)
export const getFeatured = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("categories").order("desc").take(8);
  },
});

// Get a single category by ID
export const getById = query({
  args: { id: v.id("categories") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Generate upload URL for category image
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    // Step 1: Generate a storage URL that's valid for one hour
    return await ctx.storage.generateUploadUrl();
  },
});

// Create a new category with image
export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    image: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Step 3: Save the category with the storage ID
    return await ctx.db.insert("categories", {
      name: args.name,
      description: args.description,
      image: args.image,
    });
  },
});

// Remove a category
export const remove = mutation({
  args: {
    id: v.id("categories"),
  },
  handler: async (ctx, args) => {
    const category = await ctx.db.get(args.id);

    // If category has an image, delete it from storage
    if (category?.image) {
      await ctx.storage.delete(category.image);
    }

    return await ctx.db.delete(args.id);
  },
});

export const getImageUrl = query({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

// Update a category
export const update = mutation({
  args: {
    id: v.id("categories"),
    name: v.string(),
    description: v.optional(v.string()),
    image: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...data } = args;
    return await ctx.db.patch(id, data);
  },
});

export const getProductCount = query({
  args: { categoryId: v.id("categories") },
  handler: async (ctx, args) => {
    const products = await ctx.db
      .query("products")
      .filter((q) => q.eq(q.field("category"), args.categoryId))
      .collect();
    return products.length;
  },
});
