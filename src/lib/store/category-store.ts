import { create } from "zustand";
import { Category } from "@/lib/types/category";

export interface CategoryFilters {
  sortBy: "name-asc" | "name-desc";
}

const defaultFilters: CategoryFilters = {
  sortBy: "name-asc",
};

interface CategoryStore {
  categories: Category[];
  filters: CategoryFilters;
  setCategories: (categories: Category[]) => void;
  setFilter: <K extends keyof CategoryFilters>(
    key: K,
    value: CategoryFilters[K]
  ) => void;
}

export const useCategoryStore = create<CategoryStore>((set) => ({
  categories: [],
  filters: defaultFilters,
  setCategories: (categories) => set({ categories }),
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),
}));
