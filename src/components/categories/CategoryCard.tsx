import { Card } from "@/components/ui/card";
import { Category } from "@/lib/types/category";
import Link from "next/link";
import { CategoryImage } from "./CategoryImage";

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/products?category=${category._id}`}
      className="block group focus:outline-none"
    >
      <Card className="border-0 overflow-hidden duration-200 bg-background flex flex-col p-0 relative shadow-lg group-hover:shadow-xl group-hover:-translate-y-1 group-hover:scale-105 transition-transform">
        {category.image && (
          <div className="relative w-full h-96 bg-muted rounded-xl">
            <CategoryImage
              storageId={category.image}
              alt={category.name}
              className="object-fill w-full h-full transition-all duration-200 group-hover:brightness-105 rounded-xl"
            />
          </div>
        )}
        <div className="flex-1 flex flex-col items-start gap-2 px-6 pt-4 pb-6">
          <h3 className="font-bold text-xl mb-0.5 text-foreground">
            {category.name}
          </h3>
          <div className="w-full flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Explore Now!</span>
            <span className="text-2xl text-muted-foreground transition-transform duration-200 group-hover:translate-x-1">
              &rarr;
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {category.productCount === undefined
              ? "..."
              : `${category.productCount} product${category.productCount === 1 ? "" : "s"}`}
          </p>
        </div>
      </Card>
    </Link>
  );
}
