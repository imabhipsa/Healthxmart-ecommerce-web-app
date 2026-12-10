import { Metadata } from "next";
import { FooterWrapper } from "@/components/FooterWrapper";
import { Navbar } from "@/components/Navbar";
import { StoreHydration } from "@/components/StoreHydration";
import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

export async function generateMetadata(): Promise<Metadata> {
  // Create a new Convex HTTP client
  const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

  // Fetch the config
  const config = await convex.query(api.config.get);

  return {
    title: config?.companyName || "Health X Mart",
    description: config?.description || "A modern e-commerce platform",
  };
}

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <StoreHydration />
      <Navbar />
      <main className="flex-grow">{children}</main>
      <FooterWrapper />
    </div>
  );
}
