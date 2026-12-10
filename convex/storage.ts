import { v } from "convex/values";
import { mutation } from "./_generated/server";

// Generate upload URL for storing files
export const generateUploadUrl = mutation({
  args: {
    contentType: v.string(),
  },
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// Get URL for stored file
export const getStorageUrl = mutation({
  args: {
    storageId: v.string(),
  },
  handler: async (ctx, { storageId }) => {
    try {
      // Try to parse if it's a JSON string
      let actualStorageId = storageId;
      try {
        const parsed = JSON.parse(storageId);
        if (parsed.storageId) {
          actualStorageId = parsed.storageId;
        }
      } catch {
        // If parsing fails, use the original ID
      }

      return await ctx.storage.getUrl(actualStorageId);
    } catch (error) {
      console.error("Failed to get storage URL:", error);
      throw error;
    }
  },
});
