"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { toast } from "react-toastify";
import { mainCategories } from "@/lib/product-categories";
import Button from "@/components/common/button";

export type ProductFormValues = {
  id?: string;
  name?: string;
  price?: string;
  discountedPrice?: string;
  quantity?: string;
  description?: string;
  keyBenefits?: string;
  keyIngredients?: string;
  howToUse?: string;
  perfectFor?: string;
  seoMetaTitle?: string;
  seoMetaDescription?: string;
  seoSlug?: string;
  sizes?: string[];
  sizePrices?: {
    size: string;
    price: string;
    discountedPrice?: string;
    discountPercent?: number | null;
    images?: string[];
    inStock?: boolean;
  }[];
  inStock?: boolean;
  brand?: string;
  format?: string;
  aboutBrand?: string;
  shipping?: string;
  category?: string;
  subcategory?: string[];
  isNewArrival?: boolean;
  isOffer?: boolean;
  isBestSelling?: boolean;
};

type AddProductModalProps = {
  open: boolean;
  onClose: () => void;
  mode?: "add" | "update";
  initialValues?: ProductFormValues | null;
};

const inputClassName =
  "rounded-full border border-primary bg-white px-4 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/35 focus:border-accent";

const textareaClassName =
  "rounded-xl border border-primary bg-white px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/35 focus:border-accent";

function parseMoney(value: string) {
  const normalized = value
    .trim()
    .replace(/^(?:৳|tk\.?|bdt)\s*/i, "");
  if (!/^(?:\d+(?:\.\d{1,2})?|\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?)$/.test(normalized)) {
    return null;
  }

  const cleaned = normalized.replaceAll(",", "");
  const amount = Number(cleaned);
  return Number.isFinite(amount) ? amount : null;
}

function getDiscountPercent(price: string, discountedPrice: string) {
  const original = parseMoney(price);
  const sale = parseMoney(discountedPrice);
  if (original === null || sale === null || original <= 0 || sale >= original) {
    return null;
  }
  return Math.round(((original - sale) / original) * 100);
}

async function uploadPhoto(file: File, label: string, size: string): Promise<string> {
  const authorization = await fetch("/api/products/image-upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ label, size }),
  });
  const ticket = await authorization.json().catch(() => null);
  if (!authorization.ok || !ticket?.url || !ticket.fields) {
    throw new Error(ticket?.error || "The server could not authorize the photo upload.");
  }
  const data = new FormData();
  for (const [key, value] of Object.entries(ticket.fields)) data.set(key, String(value));
  data.set("file", file);
  const response = await fetch(ticket.url, { method: "POST", body: data });
  const image = await response.json().catch(() => null);
  if (!response.ok || typeof image?.secure_url !== "string") {
    throw new Error(image?.error?.message || `Cloudinary rejected the photo (HTTP ${response.status}).`);
  }
  return image.secure_url;
}

export function AddProductModal({
  open,
  onClose,
  mode = "add",
  initialValues = null,
}: AddProductModalProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [price, setPrice] = useState(initialValues?.price ?? "");
  const [quantity, setQuantity] = useState(initialValues?.quantity ?? "1");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [keyBenefits, setKeyBenefits] = useState(initialValues?.keyBenefits ?? "");
  const [keyIngredients, setKeyIngredients] = useState(initialValues?.keyIngredients ?? "");
  const [howToUse, setHowToUse] = useState(initialValues?.howToUse ?? "");
  const [perfectFor, setPerfectFor] = useState(initialValues?.perfectFor ?? "");
  const [seoMetaTitle, setSeoMetaTitle] = useState(initialValues?.seoMetaTitle ?? "");
  const [seoMetaDescription, setSeoMetaDescription] = useState(initialValues?.seoMetaDescription ?? "");
  const [seoSlug, setSeoSlug] = useState(initialValues?.seoSlug ?? "");
  const [sizeInput, setSizeInput] = useState("");
  const [sizePriceInput, setSizePriceInput] = useState("");
  const [sizeDiscountPriceInput, setSizeDiscountPriceInput] = useState("");
  const [editingSize, setEditingSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState("");
  const [sizes, setSizes] = useState<string[]>(initialValues?.sizes ?? []);
  const [sizePrices, setSizePrices] = useState<
    {
      size: string;
      price: string;
      discountedPrice?: string;
      discountPercent?: number | null;
      images: string[];
      inStock: boolean;
    }[]
  >((initialValues?.sizePrices ?? []).map((variant) => ({
    ...variant, images: variant.images ?? [], inStock: variant.inStock ?? initialValues?.inStock ?? true,
  })));
  const [sizeImageFiles, setSizeImageFiles] = useState<Record<string, File[]>>({});
  const uploadedPhotos = useRef(new Map<string | File, string>());
  const sizeImageInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [brand, setBrand] = useState(initialValues?.brand ?? "Zenlora");
  const [format, setFormat] = useState(initialValues?.format ?? "");
  const [aboutBrand, setAboutBrand] = useState(initialValues?.aboutBrand ?? "");
  const [shipping, setShipping] = useState(initialValues?.shipping ?? "");
  const [category, setCategory] = useState(initialValues?.category ?? "");
  const [subcategory, setSubcategory] = useState<string[]>(initialValues?.subcategory ?? []);
  const [isNewArrival, setIsNewArrival] = useState(Boolean(initialValues?.isNewArrival));
  const [isOffer, setIsOffer] = useState(Boolean(initialValues?.isOffer));
  const [isBestSelling, setIsBestSelling] = useState(Boolean(initialValues?.isBestSelling));
  const [isSaving, setIsSaving] = useState(false);

  const selectedCategory = useMemo(
    () => mainCategories.find((item) => item.value === category) ?? null,
    [category],
  );

  const resetForm = () => {
    setName("");
    setPrice("");
    setQuantity("1");
    setDescription("");
    setKeyBenefits("");
    setKeyIngredients("");
    setHowToUse("");
    setPerfectFor("");
    setSeoMetaTitle("");
    setSeoMetaDescription("");
    setSeoSlug("");
    setSizeInput("");
    setSizePriceInput("");
    setSizeDiscountPriceInput("");
    setEditingSize(null);
    setSizeError("");
    setSizes([]);
    setSizePrices([]);
    setSizeImageFiles({});
    uploadedPhotos.current.clear();
    setBrand("Zenlora");
    setFormat("");
    setAboutBrand("");
    setShipping("");
    setCategory("");
    setSubcategory([]);
    setIsNewArrival(false);
    setIsOffer(false);
    setIsBestSelling(false);
    setIsSaving(false);
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setSubcategory([]);
  };

  const cancelSizeEdit = () => {
    setEditingSize(null);
    setSizeInput("");
    setSizePriceInput("");
    setSizeDiscountPriceInput("");
    setSizeError("");
  };

  const editSize = (size: string) => {
    const variant = sizePrices.find((item) => item.size === size);
    setEditingSize(size);
    setSizeInput(size);
    setSizePriceInput(variant?.price ?? "");
    setSizeDiscountPriceInput(variant?.discountedPrice ?? "");
    setSizeError("");
  };

  const addSize = () => {
    const next = sizeInput.trim();
    const nextPrice = sizePriceInput.trim();
    const nextDiscountPrice = sizeDiscountPriceInput.trim();
    if (!next || !nextPrice) {
      setSizeError("Enter a size and price.");
      return;
    }

  if (parseMoney(nextPrice) === null || (nextDiscountPrice && parseMoney(nextDiscountPrice) === null)) {
    setSizeError("Use a valid price, such as 500 or 1,500.50.");
    return;
  }

    if (sizes.some((item) => item !== editingSize && item.toLowerCase() === next.toLowerCase())) {
      setSizeError("This size already exists. Choose a different size name.");
      return;
    }

    const updatedValues = {
      size: next,
      price: nextPrice,
      discountedPrice: nextDiscountPrice || undefined,
      discountPercent: getDiscountPercent(nextPrice, nextDiscountPrice),
    };
    if (editingSize !== null) {
      setSizes((current) => current.map((item) => item === editingSize ? next : item));
      setSizePrices((current) => current.map((variant) =>
        variant.size === editingSize ? { ...variant, ...updatedValues } : variant,
      ));
      if (next !== editingSize) {
        setSizeImageFiles((current) => {
          const updated = { ...current, [next]: current[editingSize] ?? [] };
          delete updated[editingSize];
          return updated;
        });
      }
    } else {
      setSizes((current) => [...current, next]);
      setSizePrices((current) => [...current, { ...updatedValues, images: [], inStock: true }]);
    }
    cancelSizeEdit();
  };

  const removeSize = (size: string) => {
    if (editingSize === size) cancelSizeEdit();
    setSizes((current) => current.filter((item) => item !== size));
    setSizePrices((current) => current.filter((item) => item.size !== size));
    setSizeImageFiles((current) => {
      const next = { ...current };
      delete next[size];
      return next;
    });
  };

  const addSizeImages = (size: string, fileList: FileList | null) => {
    if (!fileList?.length) return;
    const files = Array.from(fileList);
    setSizeImageFiles((current) => ({
      ...current,
      [size]: [...(current[size] ?? []), ...files],
    }));
    if (sizeImageInputRefs.current[size]) {
      sizeImageInputRefs.current[size]!.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Enter a product name.");
      return;
    }

    if (!quantity.trim() || !Number.isInteger(Number(quantity)) || Number(quantity) < 0) {
      toast.error("Enter a quantity of 0 or more using a whole number.");
      return;
    }

    if (!category) {
      toast.error("Select a product category.");
      return;
    }

    if (!subcategory.length) {
      toast.error("Select at least one subcategory before saving.");
      return;
    }

    if (editingSize !== null) {
      toast.error("Save or cancel the size edit before saving the product.");
      return;
    }

    if (!sizePrices[0]?.price) {
      toast.error("Add at least one size with a price before saving.");
      return;
    }

    if (
      (price && parseMoney(price) === null) ||
      sizePrices.some(
        (variant) =>
          parseMoney(variant.price) === null ||
          Boolean(variant.discountedPrice && parseMoney(variant.discountedPrice) === null),
      )
    ) {
      toast.error("Prices must contain numbers only, such as 500 or 1,500.50.");
      return;
    }

    setIsSaving(true);

    const formData = new FormData();
    if (mode === "update") {
      formData.set("id", initialValues?.id ?? "");
    }
    formData.set("name", name);
    formData.set("quantity", quantity);
    formData.set("description", description);
    formData.set("keyBenefits", keyBenefits);
    formData.set("keyIngredients", keyIngredients);
    formData.set("howToUse", howToUse);
    formData.set("perfectFor", perfectFor);
    formData.set("seoMetaTitle", seoMetaTitle);
    formData.set("seoMetaDescription", seoMetaDescription);
    formData.set("seoSlug", seoSlug);
    formData.set("inStock", String(sizePrices.some((variant) => variant.inStock)));
    formData.set("brand", brand);
    formData.set("format", format);
    formData.set("aboutBrand", aboutBrand);
    formData.set("shipping", shipping);
    formData.set("category", category);
    subcategory.forEach((value) => formData.append("subcategory", value));
    formData.set("isNewArrival", String(isNewArrival));
    formData.set("isOffer", String(isOffer));
    formData.set("isBestSelling", String(isBestSelling));
    sizes.forEach((size) => formData.append("sizes", size));
    try {
      const variants = [];
      for (const variant of sizePrices) {
        const images = new Set(variant.images);
        for (const file of sizeImageFiles[variant.size] ?? []) {
          try {
            // Reuse identical photos across sizes and when retrying a failed save.
            const key = globalThis.crypto?.subtle
              ? Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()))).join(",")
              : file;
            let url = uploadedPhotos.current.get(key);
            if (!url) {
              url = await uploadPhoto(file, seoSlug || name, variant.size);
              uploadedPhotos.current.set(key, url);
            }
            images.add(url);
          } catch (error) {
            toast.error(`${file.name}: ${error instanceof TypeError ? "Check your connection and try again." : error instanceof Error ? error.message : "Photo upload failed."}`);
            return;
          }
        }
        variants.push({ ...variant, images: [...images] });
      }
      formData.set("sizePrices", JSON.stringify(variants));
      const response = await fetch("/api/products", {
        method: mode === "update" ? "PATCH" : "POST",
        body: formData,
      }).catch(() => null);

      if (!response) {
        toast.error("The browser could not reach the server. Check your connection and the product list before trying again.");
        return;
      }

      if (response.status === 413) {
        toast.error("The server rejected the product details because the request exceeded its size limit.");
        return;
      }

      const result = (await response.json().catch(() => null)) as {
        error?: string;
        id?: string;
        warning?: string;
      } | null;

      if (!response.ok) {
        if (result?.error) {
          toast.error(result.error);
        } else if (response.status === 504) {
          toast.error("The server took too long to respond. Check the product list before trying again.");
        } else {
          toast.error(`The server returned an unexpected error (HTTP ${response.status}). Check the product list before trying again.`);
        }
        return;
      }

      if (!result?.id) {
        toast.error("The server did not confirm the save. Check the product list before trying again.");
        return;
      }

      if (result.warning) {
        toast.warn(result.warning);
      } else {
        toast.success(mode === "update" ? "Product has been updated" : "Product has been saved");
      }
      window.dispatchEvent(new Event("zenlora:products-changed"));
      onClose();
      resetForm();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
      <button
        type="button"
        aria-label="Close modal backdrop"
        className="absolute inset-0 bg-foreground/35"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-product-title"
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-primary bg-background p-6 shadow-none md:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium tracking-[0.2em] text-accent uppercase">
              Zenlora
            </p>
            <h2
              id="add-product-title"
              className="mt-2 font-serif text-3xl font-normal italic text-foreground"
            >
              {mode === "update" ? "Update Product" : "Add Product"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product modal"
            className="flex h-9 w-9 items-center justify-center rounded-full text-foreground/55 transition-colors hover:bg-primary/60 hover:text-foreground"
          >
            <HiOutlineXMark className="h-5 w-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              Product name
            </span>
            <input
              type="text"
              name="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClassName}
              placeholder="Daily SPF 50 Lotion"
            />
          </label>

          <div className="rounded-xl border border-primary bg-white p-4">
            <label className="flex flex-col gap-2">
              <span className="text-[12px] font-medium tracking-wide text-foreground/70">
                Quantity
              </span>
              <p className="text-[12px] leading-relaxed text-foreground/55">
                Available stock for this product.
              </p>
              <input
                type="number"
                name="quantity"
                min={0}
                step={1}
                required
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className={inputClassName}
                placeholder="1"
              />
            </label>
          </div>

          <div className="rounded-xl border border-primary bg-white p-4">
            <label className="flex flex-col gap-2">
              <span className="text-[12px] font-medium tracking-wide text-foreground/70">
                Description
              </span>
              <textarea
                name="description"
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="rounded-xl border border-primary bg-white px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/35 focus:border-accent"
                placeholder="A thoughtfully chosen essential for calm, balanced routines."
              />
            </label>
          </div>

          <div className="flex flex-col gap-5">
            {[
              {
                label: "Key benefits",
                name: "keyBenefits",
                value: keyBenefits,
                setValue: setKeyBenefits,
                placeholder: "For example: Hydrates skin and helps improve skin texture.",
              },
              {
                label: "Key ingredients",
                name: "keyIngredients",
                value: keyIngredients,
                setValue: setKeyIngredients,
                placeholder: "For example: Hyaluronic acid, niacinamide, and vitamin E.",
              },
              {
                label: "How to use",
                name: "howToUse",
                value: howToUse,
                setValue: setHowToUse,
                placeholder: "For example: Apply a small amount to clean skin every morning.",
              },
              {
                label: "Perfect for",
                name: "perfectFor",
                value: perfectFor,
                setValue: setPerfectFor,
                placeholder: "For example: Daily routines and all skin types.",
              },
            ].map((field) => (
              <label key={field.name} className="flex flex-col gap-2">
                <span className="text-[12px] font-medium tracking-wide text-foreground/70">
                  {field.label}
                </span>
                <textarea
                  name={field.name}
                  rows={3}
                  value={field.value}
                  onChange={(event) => field.setValue(event.target.value)}
                  className={textareaClassName}
                  placeholder={field.placeholder}
                />
              </label>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              Sizes
            </span>
            <div className="flex gap-2">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <input
                  type="text"
                  value={sizeInput}
                  onChange={(event) => setSizeInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addSize();
                    }
                  }}
                  className={inputClassName}
                  placeholder="50 ML"
                  aria-label="Size"
                />
                <input
                  type="text"
                  value={sizeDiscountPriceInput}
                  onChange={(event) => setSizeDiscountPriceInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addSize();
                    }
                  }}
                  className={inputClassName}
                  placeholder="Discount price"
                  aria-label="Discount price for size"
                />
              </div>
              <input
                type="text"
                value={sizePriceInput}
                onChange={(event) => setSizePriceInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addSize();
                  }
                }}
                className={`${inputClassName} w-28 self-start`}
                placeholder="Price"
                aria-label="Size price"
              />
              <Button
                type="button"
                variant="outline"
                onClick={addSize}
                className="self-start"
              >
                {editingSize !== null ? "Save size" : "Add"}
              </Button>
            </div>
            {editingSize !== null ? (
              <button
                type="button"
                onClick={cancelSizeEdit}
                className="self-start text-sm text-accent"
              >
                Cancel size edit
              </button>
            ) : null}
            {sizeError ? <p role="alert" className="text-sm text-red-600">{sizeError}</p> : null}
            {sizes.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {sizes.map((size) => (
                  <li key={size}>
                    <input type="hidden" name="sizes" value={size} />
                    {(() => {
                      const variant = sizePrices.find((item) => item.size === size);
                      const imageCount =
                        (variant?.images?.length ?? 0) +
                        (sizeImageFiles[size]?.length ?? 0);

                      return (
                    <span className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-primary bg-white py-1 pr-1 pl-3 text-[13px] text-foreground">
                      {size} · {variant?.price}
                      {variant?.discountedPrice ? (
                        <span className="text-accent">
                          → {variant.discountedPrice} ({getDiscountPercent(variant.price, variant.discountedPrice) ?? "—"}% off)
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => editSize(size)}
                        disabled={editingSize !== null}
                        className="px-2 text-accent disabled:opacity-40"
                        aria-label={`Edit ${size}`}
                      >
                        Edit
                      </button>
                      <input
                        ref={(element) => {
                          sizeImageInputRefs.current[size] = element;
                        }}
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={(event) => addSizeImages(size, event.target.files)}
                        aria-label={`Add images for ${size}`}
                      />
                      <button
                        type="button"
                        onClick={() => sizeImageInputRefs.current[size]?.click()}
                        className="px-1 text-accent"
                        aria-label={`Add images for ${size}`}
                      >
                        {imageCount > 0 ? `${imageCount} image${imageCount === 1 ? "" : "s"}` : "+ image"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSize(size)}
                        aria-label={`Remove ${size}`}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-foreground/50 transition-colors hover:bg-primary/60 hover:text-foreground"
                      >
                        <HiOutlineXMark className="h-3.5 w-3.5" />
                      </button>
                    </span>
                      );
                    })()}
                    <label className="mt-2 flex cursor-pointer items-center gap-2 text-[13px] text-foreground/70">
                      <input
                        type="checkbox"
                        checked={sizePrices.find((variant) => variant.size === size)?.inStock ?? true}
                        onChange={(event) => {
                          const checked = event.target.checked;
                          setSizePrices((current) => current.map((variant) =>
                            variant.size === size ? { ...variant, inStock: checked } : variant,
                          ));
                        }}
                        aria-label={`In stock for ${size}`}
                        className="h-4 w-4 shrink-0 appearance-none rounded border border-foreground/20 checked:border-accent checked:bg-accent"
                      />
                      <span>In stock</span>
                    </label>
                    <ul className="mt-2 space-y-2">
                      {(sizePrices.find((item) => item.size === size)?.images ?? []).map((src, index) => (
                        <li key={`${src}-${index}`} className="flex items-center gap-2 text-sm">
                          <a href={src} target="_blank" rel="noreferrer" className="flex min-w-0 flex-1 items-center gap-2">
                            <Image
                              src={src}
                              alt={`${size} image ${index + 1}`}
                              width={48}
                              height={48}
                              className="h-12 w-12 rounded object-cover"
                            />
                            Image {index + 1}
                          </a>
                          <button
                            type="button"
                            aria-label={`Remove image ${index + 1} for ${size}`}
                            className="p-2 text-accent"
                            onClick={() => setSizePrices((current) => current.map((variant) =>
                              variant.size === size
                                ? { ...variant, images: variant.images.filter((_, imageIndex) => imageIndex !== index) }
                                : variant,
                            ))}
                          >
                            <HiOutlineXMark className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                      {(sizeImageFiles[size] ?? []).map((file, index) => (
                        <li key={`${file.name}-${index}`} className="flex items-center gap-2 text-sm">
                          <span className="min-w-0 flex-1 truncate">{file.name}</span>
                          <button
                            type="button"
                            aria-label={`Remove ${file.name} for ${size}`}
                            className="p-2 text-accent"
                            onClick={() => setSizeImageFiles((current) => ({
                              ...current,
                              [size]: (current[size] ?? []).filter((_, imageIndex) => imageIndex !== index),
                            }))}
                          >
                            <HiOutlineXMark className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12px] text-foreground/55">
                Add each size the product is sold in.
              </p>
            )}
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              Brand
            </span>
            <input
              type="text"
              name="brand"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              className={inputClassName}
              placeholder="Zenlora"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              Format
            </span>
            <input
              type="text"
              name="format"
              value={format}
              onChange={(event) => setFormat(event.target.value)}
              className={inputClassName}
              placeholder="Skincare"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              About brand
            </span>
            <textarea
              name="aboutBrand"
              rows={4}
              value={aboutBrand}
              onChange={(event) => setAboutBrand(event.target.value)}
              className={textareaClassName}
              placeholder="Zenlora makes quiet, everyday skincare."
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              Shipping & Delivery
            </span>
            <textarea
              name="shipping"
              rows={4}
              value={shipping}
              onChange={(event) => setShipping(event.target.value)}
              className={textareaClassName}
              placeholder="Orders are packed within 1–2 business days."
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              Category
            </span>
            <select
              name="category"
              required
              value={category}
              onChange={(event) => handleCategoryChange(event.target.value)}
              className={inputClassName}
            >
              <option value="" disabled>
                Select category
              </option>
              {mainCategories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          {selectedCategory ? (
            <fieldset className="rounded-xl border border-primary bg-white p-4">
              <legend className="px-1 text-sm font-medium">Subcategories</legend>
              <p className="text-xs text-foreground/70">Select one or more under {selectedCategory.label}.</p>
              <div className="mt-3 max-h-64 space-y-4 overflow-y-auto">
                {selectedCategory.groups.map((group) => (
                  <fieldset key={group.title}>
                    <legend className="mb-1 text-sm font-medium">{group.title}</legend>
                    <div className="grid gap-x-3 sm:grid-cols-2">
                      {group.items.map((item) => {
                        const value = `${item.param}:${item.value}`;
                        return (
                          <label key={value} className="flex cursor-pointer items-center gap-2 py-1.5 text-sm">
                            <input
                              type="checkbox"
                              name="subcategory"
                              value={value}
                              checked={subcategory.includes(value)}
                              onChange={() => setSubcategory((current) =>
                                current.includes(value)
                                  ? current.filter((entry) => entry !== value)
                                  : [...current, value]
                              )}
                              className="h-4 w-4 shrink-0 accent-accent"
                            />
                            {item.label}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
            </fieldset>
          ) : null}

          <fieldset className="rounded-xl border border-primary bg-white p-4">
            <legend className="px-1 text-[12px] font-medium tracking-wide text-foreground/70">
              Flags
            </legend>
            <p className="text-[12px] leading-relaxed text-foreground/55">
              Optional. Select one, both, or neither.
            </p>
            <div className="mt-3 flex flex-wrap gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-foreground/70 transition-colors hover:text-foreground">
                <input
                  type="checkbox"
                  name="newArrival"
                  checked={isNewArrival}
                  onChange={(event) => setIsNewArrival(event.target.checked)}
                  className="h-4 w-4 shrink-0 appearance-none rounded border border-foreground/20 checked:border-accent checked:bg-accent"
                />
                <span>New Arrival</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-foreground/70 transition-colors hover:text-foreground">
                <input
                  type="checkbox"
                  name="offer"
                  checked={isOffer}
                  onChange={(event) => setIsOffer(event.target.checked)}
                  className="h-4 w-4 shrink-0 appearance-none rounded border border-foreground/20 checked:border-accent checked:bg-accent"
                />
                <span>Offer</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-foreground/70 transition-colors hover:text-foreground">
                <input
                  type="checkbox"
                  name="bestSelling"
                  checked={isBestSelling}
                  onChange={(event) => setIsBestSelling(event.target.checked)}
                  className="h-4 w-4 shrink-0 appearance-none rounded border border-foreground/20 checked:border-accent checked:bg-accent"
                />
                <span>Best Selling</span>
              </label>
            </div>
          </fieldset>

          <label className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              SEO Meta Title
            </span>
            <input
              type="text"
              name="seoMetaTitle"
              maxLength={60}
              value={seoMetaTitle}
              onChange={(event) => setSeoMetaTitle(event.target.value)}
              className={inputClassName}
              placeholder="Daily SPF 50 Lotion | Zenlora"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              SEO Meta Description
            </span>
            <textarea
              name="seoMetaDescription"
              rows={3}
              maxLength={160}
              value={seoMetaDescription}
              onChange={(event) => setSeoMetaDescription(event.target.value)}
              className={textareaClassName}
              placeholder="A short description for search results."
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[12px] font-medium tracking-wide text-foreground/70">
              Product URL Slug
            </span>
            <input
              type="text"
              name="seoSlug"
              value={seoSlug}
              onChange={(event) => setSeoSlug(event.target.value)}
              className={inputClassName}
              placeholder="daily-spf-50-lotion"
            />
          </label>

          <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" disabled={isSaving}>
              {isSaving
                ? "Saving..."
                : mode === "update"
                  ? "Update product"
                  : "Save product"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
