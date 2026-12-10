import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { isAdmin } from "./users";

export const createOrder = mutation({
  args: {
    // For authenticated users
    addressId: v.optional(v.id("addresses")),
    // For guest users - address data
    guestAddress: v.optional(v.object({
      name: v.string(),
      addressLine1: v.string(),
      addressLine2: v.optional(v.string()),
      city: v.string(),
      state: v.string(),
      postalCode: v.string(),
      country: v.string(),
      phone: v.string(),
    })),
    // For guest users - contact email
    guestEmail: v.optional(v.string()),
    items: v.array(
      v.object({
        productId: v.id("products"),
        quantity: v.number(),
        price: v.number(),
      })
    ),
    shippingMethod: v.string(),
    paymentMethod: v.string(),
    shippingCost: v.number(),
    tax: v.number(),
    discount: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  async handler(ctx, args) {
    const identity = await ctx.auth.getUserIdentity();
    const isAuthenticated = !!identity;
    
    // For authenticated users, require addressId
    if (isAuthenticated && !args.addressId) {
      throw new Error("Address ID is required for authenticated users");
    }
    
    // For guest users, require guest address and email
    if (!isAuthenticated && (!args.guestAddress || !args.guestEmail)) {
      throw new Error("Guest address and email are required for guest orders");
    }

    // Calculate total amount
    const totalAmount =
      args.items.reduce((sum, item) => sum + item.price * item.quantity, 0) +
      args.shippingCost +
      args.tax -
      (args.discount || 0);

    // Create the order
    const orderId = await ctx.db.insert("orders", {
      userId: isAuthenticated ? identity.subject : undefined,
      addressId: args.addressId,
      guestAddress: args.guestAddress,
      guestEmail: args.guestEmail,
      status: "pending",
      totalAmount,
      paymentStatus: "pending",
      paymentMethod: args.paymentMethod,
      shippingMethod: args.shippingMethod,
      shippingCost: args.shippingCost,
      tax: args.tax,
      discount: args.discount,
      notes: args.notes,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Create order items
    for (const item of args.items) {
      await ctx.db.insert("orderItems", {
        orderId,
        productId: item.productId,
        quantity: item.quantity,
        priceAtTime: item.price,
        totalPrice: item.price * item.quantity,
        createdAt: Date.now(),
      });

      // Update product stock
      const product = await ctx.db.get(item.productId);
      if (product) {
        await ctx.db.patch(item.productId, {
          stock: product.stock - item.quantity,
        });
      }
    }

    return orderId;
  },
});

export const getUserOrders = query({
  args: {},
  async handler(ctx) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      // For guest users, return empty array as orders are not persistent
      return [];
    }

    const userId = identity.subject;
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    return orders;
  },
});

export const getOrderDetails = query({
  args: { orderId: v.id("orders") },
  async handler(ctx, args) {
    const identity = await ctx.auth.getUserIdentity();
    const order = await ctx.db.get(args.orderId);
    if (!order) {
      throw new Error("Order not found");
    }

    // For authenticated users, check permissions
    if (identity) {
      const isUserAdmin = await isAdmin(ctx);
      if (!isUserAdmin && order.userId !== identity.subject) {
        throw new Error("Unauthorized");
      }
    }
    // For guest users, we could add additional verification here if needed
    // (e.g., order token, email verification, etc.)

    const items = await ctx.db
      .query("orderItems")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .collect();

    // Fetch product details for each item
    const itemsWithProducts = await Promise.all(
      items.map(async (item) => {
        const product = await ctx.db.get(item.productId);
        return {
          ...item,
          product: product
            ? {
                name: product.name,
                image: product.image,
                description: product.description,
              }
            : null,
        };
      })
    );

    // Fetch address details (for authenticated users) or use guest address
    let address = null;
    if (order.addressId) {
      address = await ctx.db.get(order.addressId);
    } else if (order.guestAddress) {
      address = order.guestAddress;
    }

    // Fetch user details (for authenticated users)
    let user = null;
    if (order.userId) {
      const userData = await ctx.db
        .query("users")
        .withIndex("by_userId", (q) => q.eq("userId", order.userId!))
        .first();
      user = userData
        ? {
            name: userData.name,
            email: userData.email,
          }
        : null;
    } else if (order.guestEmail) {
      // For guest orders, create a user-like object
      user = {
        name: order.guestAddress?.name || "Guest",
        email: order.guestEmail,
      };
    }

    return {
      order,
      items: itemsWithProducts,
      address,
      user,
    };
  },
});

export const getAllOrders = query({
  args: {},
  async handler(ctx) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized");
    }

    const isUserAdmin = await isAdmin(ctx);
    if (!isUserAdmin) {
      throw new Error("Unauthorized: Admin access required");
    }

    const orders = await ctx.db.query("orders").order("desc").collect();

    // Fetch user and address details for each order
    const ordersWithDetails = await Promise.all(
      orders.map(async (order) => {
        let user = undefined;
        let address = undefined;

        // Handle authenticated user orders
        if (order.userId) {
          const userData = await ctx.db
            .query("users")
            .withIndex("by_userId", (q) => q.eq("userId", order.userId!))
            .first();
          user = userData
            ? {
                name: userData.name,
                email: userData.email,
              }
            : undefined;

          if (order.addressId) {
            const addressData = await ctx.db.get(order.addressId);
            address = addressData
              ? {
                  name: addressData.name,
                  phone: addressData.phone,
                }
              : undefined;
          }
        }
        // Handle guest orders
        else if (order.guestEmail) {
          user = {
            name: order.guestAddress?.name || "Guest User",
            email: order.guestEmail,
          };
          address = order.guestAddress
            ? {
                name: order.guestAddress.name,
                phone: order.guestAddress.phone,
              }
            : undefined;
        }

        return {
          ...order,
          user,
          address,
        };
      })
    );

    return ordersWithDetails;
  },
});

export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed"),
      v.literal("refund_pending")
    ),
  },
  async handler(ctx, args) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized");
    }

    const isUserAdmin = await isAdmin(ctx);
    if (!isUserAdmin) {
      throw new Error("Unauthorized: Admin access required");
    }

    const order = await ctx.db.get(args.orderId);
    if (!order) {
      throw new Error("Order not found");
    }

    await ctx.db.patch(args.orderId, {
      status: args.status,
      paymentStatus: args.paymentStatus,
      updatedAt: Date.now(),
    });

    return order;
  },
});

export const cancelOrder = mutation({
  args: {
    orderId: v.id("orders"),
    reason: v.string(),
  },
  async handler(ctx, args) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized");
    }

    const isUserAdmin = await isAdmin(ctx);
    if (!isUserAdmin) {
      throw new Error("Unauthorized: Admin access required");
    }

    const order = await ctx.db.get(args.orderId);
    if (!order) {
      throw new Error("Order not found");
    }

    // Don't allow cancellation of delivered orders
    if (order.status === "delivered") {
      throw new Error("Cannot cancel a delivered order");
    }

    await ctx.db.patch(args.orderId, {
      status: "cancelled",
      notes: args.reason,
      updatedAt: Date.now(),
    });

    // If order was paid, it should be marked for refund
    if (order.paymentStatus === "paid") {
      await ctx.db.patch(args.orderId, {
        paymentStatus: "refund_pending",
      });
    }

    return order;
  },
});

// Get guest orders by email (useful for order lookup)
export const getGuestOrdersByEmail = query({
  args: { email: v.string() },
  async handler(ctx, args) {
    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(args.email)) {
      throw new Error("Invalid email format");
    }

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_guest_email", (q) => q.eq("guestEmail", args.email))
      .order("desc")
      .collect();

    return orders;
  },
});
