"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDistance } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Search } from "lucide-react";
import Link from "next/link";
import { Id } from "@/convex/_generated/dataModel";
import { useConfigStore } from "@/lib/store/config-store";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface Order {
  _id: Id<"orders">;
  userId: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: number;
  user?: {
    name: string;
    email: string;
    phone?: string;
  };
  address?: {
    name: string;
    phone: string;
  };
}

export default function AdminOrdersPage() {
  const orders = useQuery(api.orders.getAllOrders) as Order[] | undefined;
  const { config } = useConfigStore();
  const currencySymbol = config?.currency?.symbol || "$";
  const [searchQuery, setSearchQuery] = useState("");

  if (!orders) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const filteredOrders = orders.filter((order) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      order._id.toLowerCase().includes(searchLower) ||
      order.user?.name?.toLowerCase().includes(searchLower) ||
      order.user?.email?.toLowerCase().includes(searchLower) ||
      order.status.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold">Orders Management</h1>
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 w-full"
          />
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.map((order) => (
              <TableRow key={order._id}>
                <TableCell className="font-medium">
                  {order._id.slice(-6).toUpperCase()}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm">{order.user?.name || "N/A"}</span>
                    <span className="text-sm">
                      {order.user?.email || "No email"}
                    </span>
                    {order.user?.phone && (
                      <span className="text-sm text-muted-foreground">
                        {order.user?.phone}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm">
                      {order.address?.name || "N/A"}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {order.address?.phone || "No phone"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      order.status === "completed"
                        ? "default"
                        : order.status === "pending"
                          ? "secondary"
                          : "destructive"
                    }
                  >
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      order.paymentStatus === "paid" ? "default" : "secondary"
                    }
                  >
                    {order.paymentStatus}
                  </Badge>
                </TableCell>
                <TableCell>
                  {currencySymbol}
                  {order.totalAmount.toFixed(2)}
                </TableCell>
                <TableCell>
                  {formatDistance(new Date(order.createdAt), new Date(), {
                    addSuffix: true,
                  })}
                </TableCell>
                <TableCell>
                  <Link href={`/admin/manage/orders/${order._id}`}>
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {filteredOrders.map((order) => (
          <Card key={order._id} className="p-4">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="font-medium">
                  #{order._id.slice(-6).toUpperCase()}
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatDistance(new Date(order.createdAt), new Date(), {
                    addSuffix: true,
                  })}
                </div>
              </div>
              <Link href={`/admin/manage/orders/${order._id}`}>
                <Button variant="ghost" size="icon">
                  <Eye className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-1">
                <div className="text-sm font-medium">Customer</div>
                <div className="text-sm">{order.user?.name || "N/A"}</div>
                <div className="text-sm">{order.user?.email || "No email"}</div>
                {order.user?.phone && (
                  <div className="text-sm text-muted-foreground">
                    {order.user.phone}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <div className="text-sm font-medium">Contact</div>
                <div className="text-sm">{order.address?.name || "N/A"}</div>
                <div className="text-sm text-muted-foreground">
                  {order.address?.phone || "No phone"}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={
                    order.status === "completed"
                      ? "default"
                      : order.status === "pending"
                        ? "secondary"
                        : "destructive"
                  }
                >
                  {order.status}
                </Badge>
                <Badge
                  variant={
                    order.paymentStatus === "paid" ? "default" : "secondary"
                  }
                >
                  {order.paymentStatus}
                </Badge>
                <div className="text-sm font-medium">
                  {currencySymbol}
                  {order.totalAmount.toFixed(2)}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
