"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { CartProduct } from "@/context/cart-context";
import type { StoreProductCard } from "@/lib/store-products";
import { formatPrice } from "@/lib/format-price";
import { ProductCardAddToCartIcon } from "./productCartActions";
import Pagination from "./pagination";

function toCartProduct(product: StoreProductCard): CartProduct {
  return {
    productId: product.id,
    slug: product.slug ?? product.href.replace(/^\/product\//, ""),
    variantSize: product.variantSize,
    inStock: product.inStock,
    name: product.name,
    price: product.price,
    image: product.image,
    alt: product.alt,
    href: product.href,
  };
}

export type ProductGridPage = {
  products: StoreProductCard[];
  currentPage: number;
  totalPages: number;
};

export default function CategoryProductGrid({
  products, currentPage, totalPages, basePath,
}: ProductGridPage & { basePath: string }) {
  const searchParams = useSearchParams();

  const hrefForPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(page));
    }
    const next = params.toString();
    return next ? `${basePath}?${next}` : basePath;
  };

  return (
    <div className="h-full min-w-0">
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 md:gap-8">
        {products.map((product) => (
          <li key={product.href} className="h-full">
            <div className="flex h-full flex-col">
              <div className="relative">
                <Link href={product.href} className="group block">
                  <div className="relative aspect-square overflow-hidden bg-[#f2f2f0]">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.alt}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 768px) 45vw, 33vw"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center px-4 text-center text-sm text-foreground/55">
                        Product image is not available
                      </span>
                    )}
                    {product.discount !== null && product.discount > 0 ? (
                      <span className="absolute top-2 left-2 flex h-12 w-12 flex-col items-center justify-center rounded-full bg-accent text-center font-bold text-white">
                        <span className="text-[13px] leading-tight">{product.discount}%</span>
                        <span className="text-[10px] leading-tight tracking-wide">OFF</span>
                      </span>
                    ) : product.isNewArrival ? (
                      <span className="absolute top-2 left-2 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold tracking-wide text-foreground uppercase">
                        New Arrival
                      </span>
                    ) : null}
                  </div>
                </Link>
                <ProductCardAddToCartIcon product={toCartProduct(product)} />
              </div>
              <div className="mt-2 min-h-0">
                <Link href={product.href} className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 flex-1 truncate text-[12px] leading-tight text-foreground sm:text-[13px]">
                      {product.name}
                    </p>
                    <div className="shrink-0 text-right">
                      <p className="text-[14px] font-semibold leading-tight text-foreground sm:text-[15px]">
                        {formatPrice(product.price)}
                      </p>
                      {product.compareAtPrice ? (
                        <p className="text-[11px] text-foreground/45 line-through sm:text-[12px]">
                          {formatPrice(product.compareAtPrice)}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {products.length === 0 ? (
        <div className="flex h-full min-h-72 flex-col items-center justify-center px-6 py-12 text-center sm:px-12">
          <span className="mb-5 h-px w-12 bg-accent" aria-hidden="true" />
          <h2 className="font-serif text-3xl italic text-foreground sm:text-4xl">
            More to discover soon
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground/65">
            We&apos;re adding more products. If you can&apos;t find what you&apos;re looking for, we&apos;d love to help.
          </p>
          <Link
            href="/Contact"
            className="mt-7 inline-flex items-center justify-center rounded-full bg-accent px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Contact us
          </Link>
        </div>
      ) : (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          hrefForPage={hrefForPage}
        />
      )}
    </div>
  );
}
