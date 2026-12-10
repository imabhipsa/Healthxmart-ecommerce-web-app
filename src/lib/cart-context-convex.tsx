"use client";

import { createContext, useContext, useCallback, useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useConvexAuth } from "convex/react";
import { Id } from "../../convex/_generated/dataModel";

interface CartItem {
  _id?: Id<"cartItems">; // Optional for guest items
  productId: Id<"products">;
  quantity: number;
  product?: {
    name: string;
    price: number;
    image: string;
    description: string;
  };
}

interface LocalCartItem {
  productId: Id<"products">;
  quantity: number;
}

export interface CartContextType {
  items: CartItem[];
  itemCount: number;
  addItem: (productId: Id<"products">, quantity: number) => Promise<void>;
  removeItem: (productId: Id<"products">) => Promise<void>;
  updateQuantity: (
    productId: Id<"products">,
    quantity: number
  ) => Promise<void>;
  clearCart: () => void;
  isLoading: boolean;
}

const CartContext = createContext<CartContextType>({
  items: [],
  itemCount: 0,
  addItem: async () => {},
  removeItem: async () => {},
  updateQuantity: async () => {},
  clearCart: () => {},
  isLoading: true,
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const [localCart, setLocalCart] = useState<LocalCartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  
  // Convex queries and mutations
  const cartItems = useQuery(api.cart.getCartItems);
  const addToCart = useMutation(api.cart.addToCart);
  const removeFromCart = useMutation(api.cart.removeFromCart);
  const updateCartQuantity = useMutation(api.cart.updateCartQuantity);
  const clearCartMutation = useMutation(api.cart.clearCart);
  
  // Fetch product details for local cart items
  const productIds = localCart.map(item => item.productId);
  const localProducts = useQuery(
    api.products.getByIds,
    productIds.length > 0 ? { ids: productIds } : "skip"
  );

  // Load local cart from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('guest-cart');
      if (stored) {
        try {
          setLocalCart(JSON.parse(stored));
        } catch (error) {
          console.error('Failed to parse local cart:', error);
          localStorage.removeItem('guest-cart');
        }
      }
      setMounted(true);
    }
  }, []);

  // Save local cart to localStorage whenever it changes
  useEffect(() => {
    if (mounted && !isAuthenticated) {
      localStorage.setItem('guest-cart', JSON.stringify(localCart));
    }
  }, [localCart, mounted, isAuthenticated]);

  // Migrate local cart to database when user logs in
  useEffect(() => {
    const migrateLocalCart = async () => {
      if (isAuthenticated && localCart.length > 0 && mounted) {
        try {
          // Add each local cart item to the database
          for (const item of localCart) {
            await addToCart({ productId: item.productId, quantity: item.quantity });
          }
          // Clear local cart after successful migration
          setLocalCart([]);
          localStorage.removeItem('guest-cart');
        } catch (error) {
          console.error('Failed to migrate cart:', error);
        }
      }
    };
    
    migrateLocalCart();
  }, [isAuthenticated, localCart, mounted, addToCart]);

  const isLoading = authLoading || !mounted;

  // Transform items based on authentication status
  const transformedItems: CartItem[] = isAuthenticated 
    ? (cartItems?.map((item: any) => ({
        _id: item._id,
        productId: item.productId,
        quantity: item.quantity,
        product: item.product
          ? {
              name: item.product.name,
              price: item.product.price,
              image: item.product.image,
              description: item.product.description,
            }
          : undefined,
      })) ?? [])
    : (localProducts && !isAuthenticated ? localCart.map((item) => {
        const product = localProducts?.find((p: any) => p?._id === item.productId);
        return {
          productId: item.productId,
          quantity: item.quantity,
          product: product
            ? {
                name: product.name,
                price: product.price,
                image: product.image,
                description: product.description,
              }
            : undefined,
        };
      }) : localCart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        product: undefined,
      })));

  const itemCount = transformedItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const addItem = async (productId: Id<"products">, quantity: number) => {
    try {
      if (isAuthenticated) {
        await addToCart({ productId, quantity });
      } else {
        // Handle guest cart in localStorage
        setLocalCart(prev => {
          const existingItem = prev.find(item => item.productId === productId);
          if (existingItem) {
            return prev.map(item => 
              item.productId === productId 
                ? { ...item, quantity: item.quantity + quantity }
                : item
            );
          } else {
            return [...prev, { productId, quantity }];
          }
        });
      }
    } catch (error) {
      console.error("Failed to add item to cart:", error);
      throw error;
    }
  };

  const removeItem = async (productId: Id<"products">) => {
    try {
      if (isAuthenticated) {
        await removeFromCart({ productId });
      } else {
        // Handle guest cart in localStorage
        setLocalCart(prev => prev.filter(item => item.productId !== productId));
      }
    } catch (error) {
      console.error("Failed to remove item from cart:", error);
      throw error;
    }
  };

  const updateQuantity = async (
    productId: Id<"products">,
    quantity: number
  ) => {
    try {
      if (isAuthenticated) {
        await updateCartQuantity({ productId, quantity });
      } else {
        // Handle guest cart in localStorage
        if (quantity <= 0) {
          setLocalCart(prev => prev.filter(item => item.productId !== productId));
        } else {
          setLocalCart(prev => 
            prev.map(item => 
              item.productId === productId 
                ? { ...item, quantity }
                : item
            )
          );
        }
      }
    } catch (error) {
      console.error("Failed to update cart quantity:", error);
      throw error;
    }
  };

  const clearCart = useCallback(async () => {
    try {
      if (isAuthenticated) {
        await clearCartMutation();
      } else {
        // Handle guest cart in localStorage
        setLocalCart([]);
        localStorage.removeItem('guest-cart');
      }
    } catch (error) {
      console.error("Failed to clear cart:", error);
      throw error;
    }
  }, [clearCartMutation, isAuthenticated]);

  const value = {
    items: transformedItems,
    itemCount,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    isLoading,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
