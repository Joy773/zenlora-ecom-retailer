import Image, { getImageProps } from "next/image";

import Link from "next/link";
import { collectionPath } from "@/lib/catalog-paths";
import { mainCategories } from "@/lib/product-categories";
import photos from "@/lib/subcategory-photos.json";
import styles from "./hero.module.css";

const filenames: Record<string, string> = photos;
const displayPhotoOverrides: Record<string, string> = {
  // Keep repeated product records from making different subcategories look identical.
  "skincare/concern/acne": "/categories/cleanser-ai.jpg",
  "skincare/concern/oil-control": "/categories/serum-ai.jpg",
  "skincare/concern/tan-removal": "/categories/mask-ai.jpg",
  "skincare/type/eye-cream": "/categories/moisturizer-ai.jpg",
  "skincare/type/facial-wipes": "/categories/cleanser-provided.png",
  "skincare/type/hand-cream": "/categories/moisturizer.jpg",
  "skincare/type/masks-peels": "/categories/mask-provided.png",
  "skincare/type/spot-remover": "/categories/serum-provided.png",
  "skincare/type/sun-care": "/categories/spf.jpg",
};
const subcategories = mainCategories.flatMap(({ value: department, groups }) =>
  groups.flatMap(({ items }) =>
    items.flatMap((item) => {
      const { label, param, value } = item;
      const folder = `${department}/${param}/${value}`;
      const filename = filenames[folder];
      const src = displayPhotoOverrides[folder] ?? (filename ? `/products type/${folder}/${filename}` : undefined);
      return src ? [{ label, href: collectionPath(department, item), src }] : [];
    }),
  ),
);

export default function Hero() {
  const shared = {
    alt: "Zenlora skincare — Where skincare meets confidence. Two skincare bottles on a pink background. Contact zenlorabd@gmail.com.",
    sizes: "100vw",
  };
  const { props: mobile } = getImageProps({
    ...shared,
    src: "/hero/skincare-mobile.jpg",
    width: 1208,
    height: 1714,
    loading: "eager",
    fetchPriority: "high",
  });
  const { props: desktop } = getImageProps({
    ...shared,
    src: "/hero/skincare-desktop.jpg",
    width: 4256,
    height: 2394,
  });

  return (
    <section
      aria-label="Zenlora skincare feature"
      className="bg-white md:px-16 md:py-3 lg:px-20"
    >
      <div className={styles.banner}>
        <picture>
          <source
            media="(min-width: 768px)"
            srcSet={desktop.srcSet ?? desktop.src}
            sizes={desktop.sizes}
            width={desktop.width}
            height={desktop.height}
          />
          <img
            {...mobile}
            alt={shared.alt}
            className="block h-auto max-h-[calc(100dvh_-_var(--site-header-height,4.5625rem))] w-full object-contain md:max-h-[calc(100dvh_-_var(--site-header-height,4.5625rem)_-_1.5rem)] md:bg-[linear-gradient(to_bottom,#e77790_58.73%,#34405a_58.73%)]"
          />
        </picture>
        <div className={styles.window}>
          <div className={styles.track}>
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-label="Product subcategories"
                aria-hidden={copy === 1 || undefined}
                className={styles.group}
              >
                {subcategories.map(({ label, src, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      prefetch={false}
                      className={styles.item}
                      tabIndex={copy === 1 ? -1 : undefined}
                    >
                      <Image src={src} alt="" width={192} height={192} sizes="180px" />
                      <span>{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
