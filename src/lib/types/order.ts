import { Id } from "@/convex/_generated/dataModel";
import { DateRange as DayPickerDateRange } from "react-day-picker";

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refund_pending";

export type DateRange = DayPickerDateRange;

export interface OrderFilters {
  status: string;
  payment: string;
  dateRange: DateRange;
  sortBy: string;
}

export interface Order {
  _id: Id<"orders">;
  userId: string;
  addressId: Id<"addresses">;
  status: OrderStatus;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  shippingMethod: string;
  shippingCost: number;
  tax: number;
  discount?: number;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface OrderItem {
  _id: Id<"orderItems">;
  orderId: Id<"orders">;
  productId: Id<"products">;
  quantity: number;
  priceAtTime: number;
  totalPrice: number;
  createdAt: number;
  product?: {
    name: string;
    image: string;
    description: string;
  };
}
