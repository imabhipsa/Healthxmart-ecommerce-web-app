import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// This is a placeholder function that returns the storageId
// The actual URL will be fetched using a Convex query
export function getImageUrl(storageId: string) {
  if (!storageId) return "";
  if (storageId.startsWith("http")) return storageId;
  if (storageId.startsWith("/")) return storageId;

  return storageId; // Return the storageId directly
}
