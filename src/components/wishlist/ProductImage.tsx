import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  storageId: string;
  alt: string;
  className?: string;
}

export function ProductImage({ storageId, alt, className }: ProductImageProps) {
  const imageUrl = useQuery(api.products.getImageUrl, { storageId });

  if (!imageUrl) return null;

  return (
    <Image
      src={imageUrl}
      alt={alt}
      fill
      className={cn("object-cover transition-all duration-300", className)}
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      priority={false}
      onError={(e) => {
        console.error("Failed to load image:", storageId);
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}
