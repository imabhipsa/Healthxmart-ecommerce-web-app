"use client";

import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/lib/cart-context-convex";
import { ProgressProvider } from "@bprogress/next/app";
import { ThemeProvider as NextThemeProvider } from "next-themes";
import { AuthWrapper } from "./AuthWrapper";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="my-shop-theme"
      enableColorScheme={false}
    >
      <CartProvider>
        <ProgressProvider
          height="4px"
          color="#2563eb"
          options={{ showSpinner: false }}
          shallowRouting
        >
          <AuthWrapper>
            {children}
            <Toaster />
          </AuthWrapper>
        </ProgressProvider>
      </CartProvider>
    </NextThemeProvider>
  );
}
