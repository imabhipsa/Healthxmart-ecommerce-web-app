import { Metadata } from "next";
import ProductContent from "./ProductContent";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const product = await convex.query(api.products.getById, {
      id: id as Id<"products">,
    });

    if (!product) {
      return {
        title: "Product Not Found",
      };
    }

    const imageUrl = await convex.query(api.products.getImageUrl, {
      storageId: product.image,
    });

    return {
      title: product.name,
      description: product.description,
      openGraph: {
        title: product.name,
        description: product.description,
        images: [
          {
            url: imageUrl || "",
            width: 1200,
            height: 630,
            alt: product.name,
          },
        ],
        type: "website",
        siteName: "My Shop App",
      },
      twitter: {
        card: "summary_large_image",
        title: product.name,
        description: product.description,
        images: [imageUrl || ""],
      },
      robots: {
        index: true,
        follow: true,
      },
      alternates: {
        canonical: `/products/${id}`,
      },
      other: {
        price: product.price.toString(),
        availability: product.stock > 0 ? "in stock" : "out of stock",
      },
    };
  } catch (error) {
    console.error("Failed to generate metadata:", error);
    return {
      title: "Product Details",
      description: "View product details",
    };
  }
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <ProductContent productId={id} />;
}
