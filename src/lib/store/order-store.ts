import { create } from "zustand";
import { DateRange, OrderFilters } from "@/lib/types/order";

const defaultFilters: OrderFilters = {
  status: "all",
  payment: "all",
  dateRange: { from: undefined, to: undefined },
  sortBy: "date-desc",
};

interface OrderStore {
  filters: OrderFilters;
  setFilter: <K extends keyof OrderFilters>(
    key: K,
    value: OrderFilters[K]
  ) => void;
  setDateRange: (range: DateRange) => void;
  resetFilters: () => void;
}

export const useOrderStore = create<OrderStore>((set) => ({
  filters: defaultFilters,
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),
  setDateRange: (range) =>
    set((state) => ({
      filters: { ...state.filters, dateRange: range },
    })),
  resetFilters: () => set({ filters: defaultFilters }),
}));
