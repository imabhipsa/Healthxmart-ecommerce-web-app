"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { ChartContainer } from "@/components/ui/chart";
import { Loader2 } from "lucide-react";
import { useConfigStore } from "@/lib/store/config-store";

interface MonthlyData {
  month: string;
  orders: number;
  revenue: number;
}

interface ProductData {
  name: string;
  stock: number;
  price: number;
  revenue: number;
}

interface CategoryData {
  name: string;
  value: number;
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

export default function AnalyticsPage() {
  const orders = useQuery(api.orders.getAllOrders, {});
  const products = useQuery(api.products.getAll, {});
  const configStore = useConfigStore();
  const currencySymbol = configStore?.config?.currency?.symbol || "$";

  // Process orders data for charts
  const ordersByMonth = orders?.reduce(
    (acc: Record<string, MonthlyData>, order) => {
      const date = new Date(order.createdAt);
      const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;

      if (!acc[monthYear]) {
        acc[monthYear] = {
          month: monthYear,
          orders: 0,
          revenue: 0,
        };
      }

      acc[monthYear].orders += 1;
      acc[monthYear].revenue += order.totalAmount;

      return acc;
    },
    {}
  );

  const monthlyData = Object.values(ordersByMonth || {}).sort((a, b) => {
    const [aMonth, aYear] = a.month.split("/");
    const [bMonth, bYear] = b.month.split("/");
    return (
      new Date(Number(aYear), Number(aMonth) - 1).getTime() -
      new Date(Number(bYear), Number(bMonth) - 1).getTime()
    );
  });

  // Process product data for sales and inventory
  const productSales: ProductData[] =
    products?.map((product) => {
      // Calculate total revenue for this product from all orders
      const productRevenue =
        orders?.reduce((total: number, order) => {
          return total + (order.totalAmount || 0);
        }, 0) || 0;

      return {
        name: product.name,
        stock: product.stock,
        price: product.price,
        revenue: productRevenue / (products?.length || 1), // Distribute revenue equally among products as an estimate
      };
    }) || [];

  // Top selling products by revenue
  const topSellingProducts = [...productSales]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Calculate stock status distribution
  const stockStatus: CategoryData[] = [
    {
      name: "Out of Stock",
      value: products?.filter((p) => p.stock === 0).length || 0,
    },
    {
      name: "Low Stock (<10)",
      value: products?.filter((p) => p.stock > 0 && p.stock < 10).length || 0,
    },
    {
      name: "Sufficient Stock",
      value: products?.filter((p) => p.stock >= 10).length || 0,
    },
  ];

  const chartConfig = {
    orders: {
      label: "Orders",
      color: "hsl(220 70% 50%)",
    },
    revenue: {
      label: "Revenue",
      color: "hsl(120 70% 50%)",
    },
  };

  const formatCurrency = (value: number) => {
    return `${currencySymbol}${value.toLocaleString()}`;
  };

  if (!orders || !products || !configStore.config) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      <h2 className="text-3xl font-bold tracking-tight">Analytics</h2>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Monthly Orders Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="hsl(220 70% 50%)"
                  strokeWidth={2}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Monthly Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(120 70% 50%)"
                  strokeWidth={2}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Top Selling Products */}
        <Card>
          <CardHeader>
            <CardTitle>Top Selling Products by Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <BarChart data={topSellingProducts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="revenue" fill="hsl(280 70% 50%)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Stock Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Stock Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <PieChart>
                <Pie
                  data={stockStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                >
                  {stockStatus.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Product Stock Levels */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Product Stock Levels</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <BarChart data={productSales}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="stock" fill="hsl(220 70% 50%)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
