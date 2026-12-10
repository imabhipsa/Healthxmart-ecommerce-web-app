import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";

async function main() {
  const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

  console.log("Running migrations...");

  try {
    await client.mutation(api.migrations.addShowImageField);
    console.log("✅ Successfully added showImage field to existing records");
  } catch (error) {
    console.error("❌ Failed to run migration:", error);
    process.exit(1);
  }
}

main();
