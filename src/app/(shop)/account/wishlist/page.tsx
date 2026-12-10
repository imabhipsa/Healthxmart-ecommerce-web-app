import type { Metadata } from "next";
import WishlistContent from "./wishlist-content";

export const metadata: Metadata = {
  title: "My Wishlist | My Shop",
  description: "View and manage your saved items in your wishlist",
  openGraph: {
    title: "My Wishlist | My Shop",
    description: "View and manage your saved items in your wishlist",
    type: "website",
    images: [
      {
        url: "/og-wishlist.jpg",
        width: 1200,
        height: 630,
        alt: "My Wishlist",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "My Wishlist | My Shop",
    description: "View and manage your saved items in your wishlist",
  },
};

export default function WishlistPage() {
  return <WishlistContent />;
}
