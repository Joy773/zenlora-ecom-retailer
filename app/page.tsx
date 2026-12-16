import { publicPageMetadata } from "@/lib/social-metadata";
import { Suspense } from "react";
import { siteUrl } from "@/lib/site-url";
import Categories from "@/components/categories";
import AllProducts from "@/components/common/allProducts";
import ProductGridSkeleton from "@/components/common/productGridSkeleton";
import Hero from "@/components/common/hero";
import NowTrending from "@/components/NowTrending";

const title = "Zenlora – Skincare, Makeup & Haircare in Bangladesh";
const description =
  "Shop skincare, makeup and haircare at Zenlora Bangladesh. Explore cleansers, serums, sunscreens and more, with delivery in Dhaka and across Bangladesh.";
const homeUrl = new URL("/", siteUrl).href;

export const metadata = publicPageMetadata({ path: "/", title, description });

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Zenlora",
  url: homeUrl,
  description,
  publisher: {
    "@type": "OnlineStore",
    name: "Zenlora",
    url: homeUrl,
    areaServed: "Bangladesh",
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(website).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <h1 className="bg-background px-6 py-8 text-center font-serif text-3xl leading-tight text-balance text-foreground sm:py-12 sm:text-4xl lg:text-5xl">
        Skincare, Makeup &amp; Haircare in Bangladesh
      </h1>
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
