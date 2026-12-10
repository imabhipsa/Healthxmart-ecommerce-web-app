const API_URL = "https://fakestoreapi.com";

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export interface User {
  id: number;
  email: string;
  username: string;
  password: string;
  name: {
    firstname: string;
    lastname: string;
  };
  phone: string;
}

export interface Cart {
  id: number;
  userId: number;
  date: string;
  products: {
    productId: number;
    quantity: number;
  }[];
}

export const api = {
  products: {
    getAll: async (): Promise<Product[]> => {
      const res = await fetch(`${API_URL}/products`);
      return res.json();
    },
    getById: async (id: number): Promise<Product> => {
      const res = await fetch(`${API_URL}/products/${id}`);
      return res.json();
    },
    getByCategory: async (category: string): Promise<Product[]> => {
      const res = await fetch(`${API_URL}/products/category/${category}`);
      return res.json();
    },
    getAllCategories: async (): Promise<string[]> => {
      const res = await fetch(`${API_URL}/products/categories`);
      return res.json();
    },
  },
  auth: {
    login: async (username: string, password: string) => {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      return res.json();
    },
  },
  cart: {
    getAll: async (): Promise<Cart[]> => {
      const res = await fetch(`${API_URL}/carts`);
      return res.json();
    },
    getById: async (id: number): Promise<Cart> => {
      const res = await fetch(`${API_URL}/carts/${id}`);
      return res.json();
    },
    getByDateRange: async (
      startDate: string,
      endDate: string
    ): Promise<Cart[]> => {
      const res = await fetch(
        `${API_URL}/carts?startdate=${startDate}&enddate=${endDate}`
      );
      return res.json();
    },
    getByUserId: async (userId: number): Promise<Cart[]> => {
      const res = await fetch(`${API_URL}/carts/user/${userId}`);
      return res.json();
    },
    add: async (
      userId: number,
      products: { productId: number; quantity: number }[]
    ): Promise<Cart> => {
      const res = await fetch(`${API_URL}/carts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          date: new Date().toISOString(),
          products,
        }),
      });
      return res.json();
    },
    update: async (
      cartId: number,
      products: { productId: number; quantity: number }[]
    ): Promise<Cart> => {
      const res = await fetch(`${API_URL}/carts/${cartId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          products,
        }),
      });
      return res.json();
    },
    delete: async (cartId: number): Promise<Cart> => {
      const res = await fetch(`${API_URL}/carts/${cartId}`, {
        method: "DELETE",
      });
      return res.json();
    },
  },
};
