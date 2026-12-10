import { useCategoryStore } from "@/lib/store/category-store";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export const useCategories = () => {
  const { filters } = useCategoryStore();
  const categories = useQuery(api.categories.getAll, {
    sortBy: filters.sortBy,
  });
  const isLoading = categories === undefined;

  return {
    categories: categories || [],
    isLoading,
    refetch: () => {}, // Convex auto-updates, so this is a stub
  };
};
