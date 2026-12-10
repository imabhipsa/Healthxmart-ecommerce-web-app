"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useConfigStore } from "@/lib/store/config-store";
import { cn } from "@/lib/utils";
import { useQuery } from "convex/react";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Box,
  CircleDollarSign,
  Clock,
  Users,
  BarChart3,
  PieChart,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import {
  Line,
  LineChart,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  Pie,
  PieChart as RePieChart,
  ResponsiveContainer,
} from "recharts";
import { api } from "../../../convex/_generated/api";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

export default function AdminDashboard() {
  const products = useQuery(api.products.getAll, {});
  const categories = useQuery(api.categories.getAll, {});
  const orders = useQuery(api.orders.getAllOrders, {});
  const configStore = useConfigStore();

  // Add loading check
  if (!products || !categories || !orders) {
    return <div className="p-8">Loading dashboard data...</div>;
  }

  const currencySymbol = configStore?.config?.currency?.symbol || "$";

  // Calculate metrics
  const totalRevenue = orders.reduce(
    (sum, order) => sum + (order.totalAmount || 0),
    0
  );
  const lowStockProducts = products.filter((p) => p.stock < 10).length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === "delivered").length;
  const orderCompletionRate = totalOrders
    ? (completedOrders / totalOrders) * 100
    : 0;

  // Improve category distribution calculation
  const categoryDistribution = categories.map((category) => ({
    name: category.name,
    value: products.filter((p) => p.category === category._id).length,
  }));

  interface MonthlyData {
    month: string;
    revenue: number;
    orders: number;
  }

  // Calculate monthly revenue data
  const monthlyRevenueData =
    orders
      ?.reduce((acc: MonthlyData[], order) => {
        const date = new Date(order.createdAt);
        const month = date.toLocaleString("default", { month: "short" });
        const existingMonth = acc.find((item) => item.month === month);

        if (existingMonth) {
          existingMonth.revenue += order.totalAmount || 0;
          existingMonth.orders += 1;
        } else {
          acc.push({
            month,
            revenue: order.totalAmount || 0,
            orders: 1,
          });
        }
        return acc;
      }, [])
      .sort((a, b) => {
        const months = [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ];
        return months.indexOf(a.month) - months.indexOf(b.month);
      }) || [];

  // Generate sample data for mini charts
  const generateMiniChartData = (
    count: number,
    trend: "up" | "down" = "up"
  ) => {
    return Array.from({ length: 7 }, (_, i) => ({
      value: count - (trend === "up" ? 7 - i : i),
    }));
  };

  const stats = [
    {
      title: "Total Revenue",
      description: "Overall revenue this month",
      value: `${currencySymbol}${totalRevenue.toLocaleString()}`,
      icon: CircleDollarSign,
      color: "text-emerald-500",
      bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
      trend: {
        direction: "up",
        value: "12%",
        label: "vs last month",
      },
      chartData: generateMiniChartData(totalRevenue, "up"),
    },
    {
      title: "Active Products",
      description: "Products in stock",
      value: products.length,
      icon: Box,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      trend: {
        direction: "up",
        value: "8%",
        label: "product growth",
      },
      chartData: generateMiniChartData(products.length, "up"),
    },
    {
      title: "Order Completion",
      description: "Orders delivered successfully",
      value: `${orderCompletionRate.toFixed(1)}%`,
      icon: Activity,
      color: "text-violet-600",
      bgColor: "bg-violet-50 dark:bg-violet-900/20",
      trend: {
        direction: "up",
        value: "5%",
        label: "completion rate",
      },
      progress: orderCompletionRate,
    },
    {
      title: "Active Users",
      description: "Users online now",
      value: "123",
      icon: Users,
      color: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
      trend: {
        direction: "up",
        value: "18%",
        label: "user activity",
      },
      chartData: generateMiniChartData(123, "up"),
    },
  ];

  const alerts = [
    {
      title: "Low Stock Products",
      description: `${lowStockProducts} products need restock`,
      value: lowStockProducts,
      icon: AlertCircle,
      color: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-900/20",
      action: "/admin/manage/products",
      actionLabel: "View Products",
    },
    {
      title: "Pending Orders",
      description: `${pendingOrders} orders need processing`,
      value: pendingOrders,
      icon: Clock,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50 dark:bg-indigo-900/20",
      action: "/admin/manage/orders",
      actionLabel: "Process Orders",
    },
  ];

  const formatCurrency = (value: number) =>
    `${currencySymbol}${value.toLocaleString()}`;

  return (
    <div className="space-y-8 p-8 pt-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Welcome back, here&apos;s what&apos;s happening today
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            Download Report
          </Button>
          <Button size="sm">View Analytics</Button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="overflow-hidden">
            <CardHeader
              className={cn(
                "flex flex-row items-center justify-between space-y-0 pb-2",
                stat.bgColor
              )}
            >
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={cn("h-4 w-4", stat.color)} />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex items-center rounded-full px-2 py-1 text-xs font-medium",
                    stat.trend.direction === "up"
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20"
                      : "bg-red-50 text-red-600 dark:bg-red-900/20"
                  )}
                >
                  {stat.trend.direction === "up" ? (
                    <ArrowUpRight className="mr-1 h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="mr-1 h-3 w-3" />
                  )}
                  {stat.trend.value}
                </div>
              </div>
              {"progress" in stat ? (
                <Progress value={stat.progress} className="h-2" />
              ) : (
                <div className="h-[40px] w-full">
                  <LineChart data={stat.chartData} width={150} height={40}>
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke={
                        stat.color.replace("text-", "rgb(var(--") + ")/1)"
                      }
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </div>
              )}
              <div className="text-xs text-muted-foreground">
                {stat.trend.label}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alert Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {alerts.map((alert) => (
          <Card key={alert.title} className="overflow-hidden">
            <CardHeader
              className={cn(
                "flex flex-row items-center justify-between space-y-0 pb-2",
                alert.bgColor
              )}
            >
              <div>
                <CardTitle className="text-sm font-medium">
                  {alert.title}
                </CardTitle>
                <CardDescription className="mt-1">
                  {alert.description}
                </CardDescription>
              </div>
              <alert.icon className={cn("h-4 w-4", alert.color)} />
            </CardHeader>
            <CardContent>
              <div className="mt-2 flex items-center justify-between">
                <div className="text-2xl font-bold">{alert.value}</div>
                <Link href={alert.action}>
                  <Button variant="outline" size="sm">
                    {alert.actionLabel}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Monthly Revenue Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">
                Monthly Revenue & Orders
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenueData}>
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip
                    formatter={(value: number, name: string) =>
                      name === "revenue" ? formatCurrency(value) : value
                    }
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="revenue"
                    fill="#8884d8"
                    name="Revenue"
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="orders"
                    fill="#82ca9d"
                    name="Orders"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">
                Category Distribution
              </CardTitle>
              <PieChart className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={categoryDistribution.filter((cat) => cat.value > 0)}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, value, percent }) =>
                      `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                    }
                    labelLine={true}
                  >
                    {categoryDistribution.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [value, "Products"]} />
                </RePieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Products Table */}
        <Card className="col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">
                Top Performing Products
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {products.slice(0, 5).map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between border-b border-muted pb-4 last:border-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Stock: {product.stock} • Price:{" "}
                      {formatCurrency(product.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress
                      value={((product.stock || 0) / 100) * 100}
                      className="h-2 w-[100px]"
                    />
                    <span className="text-xs font-medium">
                      {product.stock}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
