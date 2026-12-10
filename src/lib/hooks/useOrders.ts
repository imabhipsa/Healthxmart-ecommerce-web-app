import { useQuery, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useOrderStore } from "@/lib/store/order-store";
import { Order } from "@/lib/types/order";
import { useCallback, useMemo } from "react";
import { isWithinInterval, startOfDay, endOfDay } from "date-fns";

export const useOrders = () => {
  const { isAuthenticated } = useConvexAuth();
  const ordersResult = useQuery(api.orders.getUserOrders);
  const filters = useOrderStore((state) => state.filters);

  const filterOrders = useCallback(
    (ordersData: Order[] | undefined) => {
      if (!ordersData) return [];

      let filtered = [...ordersData];

      // Apply status filter
      if (filters.status && filters.status !== "all") {
        filtered = filtered.filter((order) => order.status === filters.status);
      }

      // Apply payment filter
      if (filters.payment && filters.payment !== "all") {
        filtered = filtered.filter(
          (order) => order.paymentStatus === filters.payment
        );
      }

      // Apply date range filter
      if (filters.dateRange?.from && filters.dateRange?.to) {
        const start = startOfDay(filters.dateRange.from);
        const end = endOfDay(filters.dateRange.to);
        filtered = filtered.filter((order) =>
          isWithinInterval(new Date(order.createdAt), { start, end })
        );
      }

      // Apply sorting
      return filtered.sort((a, b) => {
        const sortBy = filters.sortBy || "date-desc";
        switch (sortBy) {
          case "date-asc":
            return (
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
          case "date-desc":
            return (
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
          case "amount-asc":
            return a.totalAmount - b.totalAmount;
          case "amount-desc":
            return b.totalAmount - a.totalAmount;
          default:
            return (
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        }
      });
    },
    [filters]
  );

  return useMemo(
    () => ({
      orders: isAuthenticated ? filterOrders(ordersResult) : [],
      isLoading: isAuthenticated && ordersResult === undefined,
      isEmpty: !isAuthenticated || !ordersResult || ordersResult.length === 0,
    }),
    [ordersResult, filterOrders, isAuthenticated]
  );
};
