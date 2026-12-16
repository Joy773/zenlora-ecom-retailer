"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { HiOutlineChevronDown } from "react-icons/hi2";

import Link from "next/link";
import { collectionPath, departmentFor, type Department } from "@/lib/catalog-paths";
import type { Subcategory } from "@/lib/product-categories";

const priceFilters = [
  { value: "under-500", label: "Under ৳500" },
  { value: "500-1000", label: "৳500 to ৳1000" },
  { value: "1000-1500", label: "৳1000 to ৳1500" },
  { value: "1500-2000", label: "৳1500 to ৳2000" },
  { value: "2000-3000", label: "৳2000 to ৳3000" },
  { value: "over-3000", label: "Over ৳3000" },
];

export default function Category({
  category,
  counts,
  option,
}: {
  category: Department;
  counts: Record<string, number>;
  option?: Subcategory;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const groups = departmentFor(category).groups;
  const basePath = collectionPath(category, option);
  const selected = option && `${option.param}:${option.value}`;
  const defaultOpen = groups.find((group) =>
    group.items.some((item) => item.value === option?.value)
  )?.title;
  const selectedPrices = new Set(
    (searchParams.get("price") ?? "").split(",").filter(Boolean),
  );

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    [defaultOpen ?? groups[0]?.title ?? ""]: true,
    Filters: true,
  });

  const toggleSection = (title: string) => {
    setOpenSections((current) => ({
      ...current,
      [title]: !current[title],
    }));
  };

  const categoryHref = (item?: Subcategory) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    const path = collectionPath(category, item);
    return params.size ? path + "?" + params : path;
  };

  const togglePrice = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const next = new Set(selectedPrices);

    if (next.has(value)) {
      next.delete(value);
    } else {
      next.add(value);
    }

    params.delete("page");

    if (next.size) {
      params.set("price", Array.from(next).join(","));
    } else {
      params.delete("price");
    }

    const query = params.toString();
    router.push(query ? `${basePath}?${query}` : basePath);
  };

  return (
    <aside className="w-full lg:sticky lg:top-8 lg:max-h-[calc(100vh-4rem)] lg:max-w-[16rem] lg:overflow-y-auto lg:overscroll-contain lg:pr-2">
      <button
        type="button"
        onClick={() => setMobileFiltersOpen((open) => !open)}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-primary bg-background px-4 py-3 text-left lg:hidden"
        aria-expanded={mobileFiltersOpen}
      >
        <span className="text-[12px] font-bold tracking-[0.12em] text-foreground uppercase">
          Categories & Filters
        </span>
        <HiOutlineChevronDown
          className={`h-4 w-4 text-foreground/50 transition-transform ${
            mobileFiltersOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`mt-4 flex flex-col gap-8 lg:mt-0 ${
          mobileFiltersOpen ? "flex" : "hidden lg:flex"
        }`}
      >
        {groups.map((group) => {
          const isOpen = Boolean(openSections[group.title]);

          return (
            <div key={group.title}>
              <button
                type="button"
                onClick={() => toggleSection(group.title)}
                className="flex w-full items-center justify-between gap-3 text-left"
                aria-expanded={isOpen}
              >
                <span className="text-[12px] font-bold tracking-[0.12em] text-foreground uppercase">
                  {group.title}
                </span>
                <HiOutlineChevronDown
                  className={`h-4 w-4 text-foreground/50 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen ? (
                <ul className="mt-4">
                  {group.items.map((option) => {
                    const value = `${option.param}:${option.value}`;
                    const isActive = selected === value;

                    return (
                      <li key={value} className="border-b border-foreground/10">
                        <Link
                          href={categoryHref(isActive ? undefined : option)}
                          prefetch={false}
                          className={`flex w-full items-center justify-between gap-3 py-3 text-left text-[13px] transition-colors ${
                            isActive
                              ? "text-accent"
                              : "text-foreground/70 hover:text-foreground"
                          }`}
                        >
                          <span className="pr-2">{option.label}</span>
                          <span className="shrink-0 text-foreground/50">
                            {counts[`${option.param}:${option.value}`] ?? 0}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}

        <div>
          <button
            type="button"
            onClick={() => toggleSection("Filters")}
            className="flex w-full items-center justify-between gap-3 text-left"
            aria-expanded={Boolean(openSections.Filters)}
          >
            <span className="text-[12px] font-bold tracking-[0.12em] text-foreground uppercase">
              Filters
            </span>
            <HiOutlineChevronDown
              className={`h-4 w-4 text-foreground/50 transition-transform ${
                openSections.Filters ? "rotate-180" : ""
              }`}
            />
          </button>

          {openSections.Filters ? (
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-4">
              {priceFilters.map((filter) => {
                const checked = selectedPrices.has(filter.value);

                return (
                  <li key={filter.value}>
                    <label className="flex cursor-pointer items-center gap-2 text-[12px] text-foreground/70 transition-colors hover:text-foreground sm:text-[13px]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePrice(filter.value)}
                        className="h-4 w-4 shrink-0 appearance-none rounded border border-foreground/20 checked:border-accent checked:bg-accent"
                      />
                      <span>{filter.label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
