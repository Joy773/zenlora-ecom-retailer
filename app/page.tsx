import { publicPageMetadata } from "@/lib/social-metadata";
import { Suspense } from "react";
import { serializeJsonLd, websiteSchema } from "@/lib/schema";
import Categories from "@/components/categories";
import AllProducts from "@/components/common/allProducts";
import ProductGridSkeleton from "@/components/common/productGridSkeleton";
import Hero from "@/components/common/hero";
import NowTrending from "@/components/NowTrending";

const title = "Zenlora – Skincare, Makeup & Haircare in Bangladesh";
const description =
  "Shop skincare, makeup and haircare at Zenlora Bangladesh. Explore cleansers, serums, sunscreens and more, with delivery in Dhaka and across Bangladesh.";

export const metadata = publicPageMetadata({ path: "/", title, description });

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteSchema(description)) }}
      />
      <Hero />
      <Categories />
      <Suspense
        fallback={
          <div className="px-8 py-12 md:px-16 lg:px-20">
            <ProductGridSkeleton />
          </div>
        }
      >
        <AllProducts />
      </Suspense>
      <NowTrending />
    </>
  );
}
