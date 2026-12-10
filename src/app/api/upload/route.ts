import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

// Allowed image types
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];

if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
  throw new Error("NEXT_PUBLIC_CONVEX_URL is not defined");
}

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return new Response("No file provided", { status: 400 });
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return new Response(
        `Invalid file type. Allowed types: ${ALLOWED_TYPES.join(", ")}`,
        { status: 400 }
      );
    }

    // Validate file size (e.g., 5MB limit)
    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_SIZE) {
      return new Response("File size too large. Maximum size is 5MB", {
        status: 400,
      });
    }

    try {
      // Get upload URL from Convex
      const uploadUrl = await client.mutation(api.storage.generateUploadUrl, {
        contentType: file.type,
      });

      if (!uploadUrl) {
        throw new Error("Failed to generate upload URL");
      }

      // Upload file to Convex storage
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!result.ok) {
        throw new Error(`Failed to upload to storage: ${result.statusText}`);
      }

      // Get the storage ID directly from the response
      const storageId = await result.text();

      // Get the URL of the uploaded file
      const url = await client.mutation(api.storage.getStorageUrl, {
        storageId: storageId.trim(), // Ensure no whitespace
      });

      if (!url) {
        throw new Error("Failed to get storage URL");
      }

      return Response.json({ url });
    } catch (convexError) {
      console.error("Convex operation failed:", convexError);
      return new Response(
        `Storage operation failed: ${convexError instanceof Error ? convexError.message : "Unknown error"}`,
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Upload error:", error);
    return new Response(
      `Upload failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      { status: 500 }
    );
  }
}
