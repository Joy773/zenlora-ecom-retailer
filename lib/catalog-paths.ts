import { mainCategories, type Subcategory } from "./product-categories";

export type Department = (typeof mainCategories)[number]["value"];

// Keep public URLs independent of the filter keys stored on products.
const slugs = new Map([
  ["moisturizers", "moisturizer"],
  ["serum-oils", "serum"],
  ["toners-astringents", "toner"],
]);

export function collectionSlug(item: Subcategory) {
  return slugs.get(item.value) ?? item.value;
}

export function departmentFor(category: Department) {
  return mainCategories.find((entry) => entry.value === category)!;
}

export function collectionPath(category: Department, item?: Subcategory) {
  return item ? `/${category}/${collectionSlug(item)}` : `/${category}`;
}

export function collectionMenu(category: Department) {
  return departmentFor(category).groups.map(({ title, items }) => ({
    title,
    items: items.map((item) => ({
      label: item.label,
      href: collectionPath(category, item),
    })),
  }));
}
