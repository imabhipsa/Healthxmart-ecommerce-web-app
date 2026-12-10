import { mutation } from "./_generated/server";

// Migration to add showImage field to existing siteConfig records
export const addShowImageField = mutation({
  args: {},
  handler: async (ctx) => {
    const configs = await ctx.db.query("siteConfig").collect();
    for (const config of configs) {
      await ctx.db.patch(config._id, {
        heroSection: {
          ...config.heroSection,
          showImage: true, // Default to showing images for existing records
        },
      });
    }
  },
});

// Migration to add enableDarkMode field to existing siteConfig records
export const addEnableDarkModeField = mutation({
  args: {},
  handler: async (ctx) => {
    const configs = await ctx.db.query("siteConfig").collect();
    for (const config of configs) {
      await ctx.db.patch(config._id, {
        features: {
          ...config.features,
          enableDarkMode: true, // Default to enabled for existing records
        },
      });
    }
  },
});
