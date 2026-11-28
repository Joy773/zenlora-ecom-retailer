import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { connectMongoose } from "@/lib/mongoose";
import { siteUrl } from "@/lib/site-url";
import { Product } from "@/models/Product";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  await connectMongoose();
  const products = await Product.find().select("seoSlug updatedAt").lean();
  const pages = ["/", "/skincare", "/makeup", "/haircare", "/offers", "/new-arrivals"];
  return [
    ...pages.map((path) => ({ url: new URL(path, siteUrl).href })),
    ...products.map((product) => ({
      url: new URL(`/product/${encodeURIComponent(product.seoSlug?.trim() || String(product._id))}`, siteUrl).href,
      lastModified: product.updatedAt,
    })),
  ];
}
