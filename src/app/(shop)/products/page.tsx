import { Suspense } from "react";
import ProductsContent from "./products-content";
import { Loader2 } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products | My Shop",
  description: "Browse our collection of amazing products",
  keywords: ["shop", "products", "e-commerce", "online store"],
  openGraph: {
    title: "Products | My Shop",
    description: "Browse our collection of amazing products",
    type: "website",
  },
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
