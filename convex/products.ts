import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all products
export const getAll = query({
  args: {
    categoryIds: v.optional(v.array(v.string())),
    minPrice: v.optional(v.number()),
    maxPrice: v.optional(v.number()),
    page: v.optional(v.number()),
    itemsPerPage: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const productsQuery = ctx.db.query("products");
    let filteredQuery = productsQuery;

    // Apply category filter
    if (args.categoryIds && args.categoryIds.length > 0) {
      filteredQuery = filteredQuery.filter((q) =>
        q.eq(q.field("category"), args.categoryIds![0])
      );
    }

    // Apply price filter
    if (args.minPrice !== undefined) {
      filteredQuery = filteredQuery.filter((q) =>
        q.gte(q.field("price"), args.minPrice!)
      );
    }
    if (args.maxPrice !== undefined) {
      filteredQuery = filteredQuery.filter((q) =>
        q.lte(q.field("price"), args.maxPrice!)
      );
    }

    // Collect all filtered results
    const results = await filteredQuery.collect();

    // Apply pagination
    if (args.page !== undefined && args.itemsPerPage !== undefined) {
      const start = (args.page - 1) * args.itemsPerPage;
      const end = start + args.itemsPerPage;
      return results.slice(start, end);
    }

    return results;
  },
});

// Get products by category
export const getByCategory = query({
  args: { categoryId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("products")
      .filter((q) => q.eq(q.field("category"), args.categoryId))
      .collect();
  },
});

// Get a single product by ID
export const getById = query({
  args: { id: v.id("products") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Get multiple products by IDs
export const getByIds = query({
  args: { ids: v.array(v.id("products")) },
  handler: async (ctx, args) => {
    const products = await Promise.all(
      args.ids.map(id => ctx.db.get(id))
    );
    return products.filter(Boolean); // Filter out null results
  },
});

// Create a new product
export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    price: v.number(),
    category: v.string(),
    image: v.string(),
    stock: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("products", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("products"),
    name: v.string(),
    description: v.string(),
    price: v.number(),
    category: v.string(),
    image: v.string(),
    stock: v.number(),
  },
  handler: async (ctx, args) => {
    const { id, ...data } = args;
    return await ctx.db.patch(id, data);
  },
});

export const remove = mutation({
  args: {
    id: v.id("products"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.id);
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const getImageUrl = query({
  args: { storageId: v.string() },
  async handler(ctx, args) {
    return await ctx.storage.getUrl(args.storageId);
  },
});

// Get total count of filtered products
export const getTotalCount = query({
  args: {
    categoryIds: v.optional(v.array(v.string())),
    minPrice: v.optional(v.number()),
    maxPrice: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const productsQuery = ctx.db.query("products");
    let filteredQuery = productsQuery;

    // Apply category filter
    if (args.categoryIds && args.categoryIds.length > 0) {
      filteredQuery = filteredQuery.filter((q) =>
        q.eq(q.field("category"), args.categoryIds![0])
      );
    }

    // Apply price filter
    if (args.minPrice !== undefined) {
      filteredQuery = filteredQuery.filter((q) =>
        q.gte(q.field("price"), args.minPrice!)
      );
    }
    if (args.maxPrice !== undefined) {
      filteredQuery = filteredQuery.filter((q) =>
        q.lte(q.field("price"), args.maxPrice!)
      );
    }

    // Return total count of filtered results
    const results = await filteredQuery.collect();
    return results.length;
  },
});
