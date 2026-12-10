"use client";
import { useCategories } from "@/lib/hooks/useCategories";
import { CategoryFilters } from "@/components/categories/CategoryFilters";
import { CategoryList } from "@/components/categories/CategoryList";
import { useCategoryStore } from "@/lib/store/category-store";

export default function CategoriesContent() {
  const { categories, isLoading } = useCategories();
  const { filters, setFilter } = useCategoryStore();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Categories</h1>
      <CategoryFilters
        sortBy={filters.sortBy}
        onSortChange={(v) => setFilter("sortBy", v)}
      />
      {isLoading ? (
        <div className="animate-pulse h-32 w-full bg-gray-200 rounded" />
      ) : (
        <CategoryList categories={categories} />
      )}
    </div>
  );
}
