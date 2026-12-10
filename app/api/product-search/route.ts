import { NextResponse } from "next/server";
import { getStoreProducts } from "@/lib/store-products";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (!query) return NextResponse.json({ products: [] });

  const products = await getStoreProducts({ search: query, limit: 6 });

  return NextResponse.json({
    products: products.map((product) => ({
      name: product.name,
      // Search results need a stable route even if a product's stored SEO slug
      // is stale or malformed. The detail page also resolves by Mongo ID.
      href: `/product/${encodeURIComponent(product.id)}`,
      image: product.image,
      price: product.price,
    })),
  });
}
