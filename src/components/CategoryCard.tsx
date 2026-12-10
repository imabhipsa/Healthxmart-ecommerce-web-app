"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface Category {
  _id: Id<"categories">;
  name: string;
  description?: string;
  image?: string;
  productCount?: number;
}

function CategoryImage({ storageId, alt }: { storageId: string; alt: string }) {
  const imageUrl = useQuery(api.categories.getImageUrl, { storageId });

  if (!imageUrl) return null;

  return (
    <Image
      src={imageUrl}
      alt={alt}
      fill
      className="object-cover"
      sizes="64px"
      onError={(e) => {
        console.error("Failed to load image:", storageId);
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/products?category=${category._id}`}
      className="group block p-6 bg-white dark:bg-gray-900 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 dark:border-gray-800"
    >
      <div className="flex items-center gap-4">
        {category.image && (
          <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
            <CategoryImage storageId={category.image} alt={category.name} />
          </div>
        )}
        <div className="flex-1">
          <h3 className="text-lg font-medium capitalize text-gray-900 dark:text-white group-hover:text-pink-600 transition-colors">
            {category.name}
          </h3>
          {category.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">
              {category.description}
            </p>
          )}
          {category.productCount !== undefined && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {category.productCount} Products
            </p>
          )}
        </div>
        <ArrowRight className="h-5 w-5 text-gray-400 dark:text-gray-500 group-hover:text-pink-600 transform group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}
