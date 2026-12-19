import { invalidateCatalogProduct } from "@/lib/catalog-cache";
import { productSearchFilter, searchIndex } from "@/lib/product-search";
import { pageWindow } from "@/lib/pagination";
import { subcategoryList } from "@/lib/product-categories";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { auth } from "@/admin-auth";
import { deleteProductImages, uploadProductImage } from "@/lib/cloudinary";
import { connectMongoose } from "@/lib/mongoose";
import { getDiscountPercent, isValidMoney, Product } from "@/models/Product";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readSubcategories(formData: FormData) {
  return [...new Set(formData.getAll("subcategory")
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim()).filter(Boolean))];
}

function flag(formData: FormData, key: string) {
  return text(formData, key) === "true";
}

function normalizeSlug(value: string) {
  return value.trim().toLowerCase();
}

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function hasInvalidPrices(
  variants: { price: string; discountedPrice?: string }[],
) {
  return variants.some(
    (variant) =>
      !isValidMoney(variant.price) ||
      Boolean(variant.discountedPrice && !isValidMoney(variant.discountedPrice)),
  );
}

async function uploadVariantImages(formData: FormData, product: { id: string; name: string; seoSlug: string }) {
  const sizes = formData.getAll("sizeImageSizes");
  const uploads = await Promise.allSettled(formData.getAll("sizeImages").flatMap((file, index) => {
    if (!(file instanceof File) || !file.size) return [];
    const size = sizes[index];
    if (typeof size !== "string") throw new Error("Missing image size");
    return uploadProductImage(file, { ...product, size, position: index + 1 })
      .then(({ url, publicId }) => ({ size, url, publicId }));
  }));
  const completed = uploads.filter((result) => result.status === "fulfilled").map((result) => result.value);
  const failed = uploads.find((result) => result.status === "rejected");
  if (failed) {
    await deleteProductImages(completed.map((image) => image.publicId));
    throw failed.reason;
  }
  return completed;
}

function sizePrices(
  formData: FormData,
  uploadedImages: { size: string; url: string }[] = [],
) {
  const value = text(formData, "sizePrices");
  if (!value) return [];

  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    const variants = parsed.filter(
      (item): item is {
        size: string;
        price: string;
        discountedPrice?: string;
        images?: string[];
        inStock?: boolean;
      } =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as { size?: unknown }).size === "string" &&
        typeof (item as { price?: unknown }).price === "string" &&
        (item as { size: string }).size.trim() !== "" &&
        (item as { price: string }).price.trim() !== "",
    );
    return variants.map((variant) => ({
      ...variant,
      inStock: typeof variant.inStock === "boolean" ? variant.inStock : flag(formData, "inStock"),
      discountPercent: getDiscountPercent(variant.price, variant.discountedPrice ?? ""),
      images: [
        ...(Array.isArray(variant.images) ? variant.images : []),
        ...uploadedImages.filter((image) => image.size === variant.size).map((image) => image.url),
      ],
    }));
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const session = await auth();

  if (session?.user?.role !== "admin") {
    return NextResponse.json(
      { error: "Admin access is required to view products." },
      { status: 403 },
    );
  }

  await connectMongoose();

  const params = new URL(request.url).searchParams;
  const filter: Record<string, unknown> = {};
  const category = params.get("category");
  const type = params.get("type");
  const concern = params.get("concern");
  if (category) filter.category = category;
  if (type) filter.subcategory = `type:${type}`;
  else if (concern) filter.subcategory = `concern:${concern}`;

  const search = params.get("q")?.trim();
  if (search) Object.assign(filter, productSearchFilter(search, true));

  const size = 20;
  const count = Product.countDocuments(filter);
  const query = Product.find(filter).sort({ createdAt: -1, _id: -1 });
  if (search) {
    count.hint(searchIndex);
    query.hint(searchIndex);
  }
  const { currentPage, totalPages, offset } = pageWindow(await count, size, params.get("page"));
  const products = await query.skip(offset).limit(size).lean();

  return NextResponse.json({
    currentPage, totalPages,
    products: products.map((product) => ({
      id: String(product._id),
      name: product.name,
      price: product.sizePrices?.[0]?.price ?? "",
      discountedPrice: product.sizePrices?.[0]?.discountedPrice ?? "",
      discount: product.sizePrices?.[0]?.discountPercent ?? null,
      quantity: product.quantity,
      description: product.description ?? "",
      keyBenefits: product.keyBenefits ?? "",
      keyIngredients: product.keyIngredients ?? "",
      howToUse: product.howToUse ?? "",
      perfectFor: product.perfectFor ?? "",
      seoMetaTitle: product.seoMetaTitle ?? "",
      seoMetaDescription: product.seoMetaDescription ?? "",
      seoSlug: product.seoSlug ?? "",
      images: (product.sizePrices ?? []).flatMap((variant) => variant.images ?? []),
      sizes: product.sizes ?? [],
      sizePrices: (product.sizePrices ?? []).map((variant) => ({
        ...variant,
        discountPercent: getDiscountPercent(
          variant.price ?? "",
          variant.discountedPrice ?? "",
        ),
      })),
      inStock: product.inStock ?? true,
      brand: product.brand ?? "",
      format: product.format ?? "",
      aboutBrand: product.aboutBrand ?? "",
      shipping: product.shipping ?? "",
      category: product.category,
      subcategory: subcategoryList(product.subcategory),
      isNewArrival: Boolean(product.isNewArrival),
      isOffer: Boolean(product.isOffer),
      isBestSelling: Boolean(product.isBestSelling),
    })),
  });
}

export async function POST(request: Request) {
  const session = await auth();

  if (session?.user?.role !== "admin") {
    return NextResponse.json(
      { error: "Admin access is required to save a product." },
      { status: 403 },
    );
  }

  const formData = await request.formData();
  const name = text(formData, "name");
  const quantity = Number(text(formData, "quantity"));
  const category = text(formData, "category");
  const subcategory = readSubcategories(formData);
  const seoSlug = normalizeSlug(text(formData, "seoSlug"));
  const submittedSizePrices = sizePrices(formData);
  const price = submittedSizePrices[0]?.price ?? "";

  if (!name || !price || !category || !subcategory.length || !Number.isFinite(quantity)) {
    return NextResponse.json(
      { error: "Name, price, quantity, category, and subcategory are required." },
      { status: 400 },
    );
  }

  if (hasInvalidPrices(submittedSizePrices)) {
    return NextResponse.json(
      { error: "Prices must contain numbers only, such as 500 or 1,500.50." },
      { status: 400 },
    );
  }

  if (quantity < 0) {
    return NextResponse.json(
      { error: "Quantity cannot be negative." },
      { status: 400 },
    );
  }

  await connectMongoose();
  if (seoSlug && await Product.exists({ seoSlug })) {
    return NextResponse.json(
      { error: "This product URL slug is already in use." },
      { status: 409 },
    );
  }

  const productId = new mongoose.Types.ObjectId();
  let sizeImages;

  try {
    sizeImages = await uploadVariantImages(formData, { id: productId.toString(), name, seoSlug });
  } catch (error) {
    const message =
      error instanceof Error && error.message === "Cloudinary is not configured"
        ? "Add Cloudinary keys in .env.local before saving product images."
        : "Could not upload the product images.";

    return NextResponse.json({ error: message }, { status: 500 });
  }

  try {
    const product = await Product.create({
      _id: productId,
      name,
      quantity,
      description: text(formData, "description"),
      keyBenefits: text(formData, "keyBenefits"),
      keyIngredients: text(formData, "keyIngredients"),
      howToUse: text(formData, "howToUse"),
      perfectFor: text(formData, "perfectFor"),
      seoMetaTitle: text(formData, "seoMetaTitle"),
      seoMetaDescription: text(formData, "seoMetaDescription"),
      seoSlug: seoSlug || undefined,
      sizes: formData
        .getAll("sizes")
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean),
      sizePrices: sizePrices(formData, sizeImages),
      inStock: submittedSizePrices.some((variant) => variant.inStock),
      brand: text(formData, "brand"),
      format: text(formData, "format"),
      aboutBrand: text(formData, "aboutBrand"),
      shipping: text(formData, "shipping"),
      category,
      subcategory,
      isNewArrival: flag(formData, "isNewArrival"),
      isOffer: flag(formData, "isOffer"),
      isBestSelling: flag(formData, "isBestSelling"),
    });

    invalidateCatalogProduct(String(product._id));
    return NextResponse.json({ id: product._id.toString() });
  } catch (error) {
    await deleteProductImages((sizeImages ?? []).map((image) => image.publicId));
    if (isDuplicateKeyError(error)) {
      return NextResponse.json(
        { error: "This product URL slug is already in use." },
        { status: 409 },
      );
    }
    throw error;
  }
}

export async function PATCH(request: Request) {
  const session = await auth();

  if (session?.user?.role !== "admin") {
    return NextResponse.json(
      { error: "Admin access is required to update a product." },
      { status: 403 },
    );
  }

  const formData = await request.formData();
  const id = text(formData, "id");
  const name = text(formData, "name");
  const quantity = Number(text(formData, "quantity"));
  const category = text(formData, "category");
  const subcategory = readSubcategories(formData);
  const seoSlug = normalizeSlug(text(formData, "seoSlug"));
  const submittedSizePrices = sizePrices(formData);
  const price = submittedSizePrices[0]?.price ?? "";

  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(
      { error: "A valid product id is required." },
      { status: 400 },
    );
  }

  if (!name || !price || !category || !subcategory.length || !Number.isFinite(quantity)) {
    return NextResponse.json(
      { error: "Name, price, quantity, category, and subcategory are required." },
      { status: 400 },
    );
  }

  if (hasInvalidPrices(submittedSizePrices)) {
    return NextResponse.json(
      { error: "Prices must contain numbers only, such as 500 or 1,500.50." },
      { status: 400 },
    );
  }

  if (quantity < 0) {
    return NextResponse.json(
      { error: "Quantity cannot be negative." },
      { status: 400 },
    );
  }

  await connectMongoose();
  if (seoSlug && await Product.exists({ seoSlug, _id: { $ne: id } })) {
    return NextResponse.json(
      { error: "This product URL slug is already in use." },
      { status: 409 },
    );
  }

  const product = await Product.findById(id);
  if (!product) {
    return NextResponse.json({ error: "Product was not found." }, { status: 404 });
  }

  let uploadedSizeImages;

  try {
    uploadedSizeImages = await uploadVariantImages(formData, { id, name, seoSlug });
  } catch (error) {
    const message =
      error instanceof Error && error.message === "Cloudinary is not configured"
        ? "Add Cloudinary keys in .env.local before saving product images."
        : "Could not upload the product images.";

    return NextResponse.json({ error: message }, { status: 500 });
  }

  product.name = name;
  product.quantity = quantity;
  product.description = text(formData, "description");
  product.keyBenefits = text(formData, "keyBenefits");
  product.keyIngredients = text(formData, "keyIngredients");
  product.howToUse = text(formData, "howToUse");
  product.perfectFor = text(formData, "perfectFor");
  product.seoMetaTitle = text(formData, "seoMetaTitle");
  product.seoMetaDescription = text(formData, "seoMetaDescription");
  product.seoSlug = seoSlug || undefined;
  product.sizes = formData
    .getAll("sizes")
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);
  product.set("sizePrices", sizePrices(formData, uploadedSizeImages));
  product.inStock = submittedSizePrices.some((variant) => variant.inStock);
  product.brand = text(formData, "brand");
  product.format = text(formData, "format");
  product.aboutBrand = text(formData, "aboutBrand");
  product.shipping = text(formData, "shipping");
  product.category = category;
  product.subcategory = subcategory;
  product.isNewArrival = flag(formData, "isNewArrival");
  product.isOffer = flag(formData, "isOffer");
  product.isBestSelling = flag(formData, "isBestSelling");

  try {
    await product.save();
  } catch (error) {
    await deleteProductImages((uploadedSizeImages ?? []).map((image) => image.publicId));
    if (isDuplicateKeyError(error)) {
      return NextResponse.json(
        { error: "This product URL slug is already in use." },
        { status: 409 },
      );
    }
    throw error;
  }
  invalidateCatalogProduct(String(product._id));
  await Product.updateOne(
    { _id: product._id },
    {
      $unset: {
        price: 1,
        discountedPrice: 1,
        discount: 1,
        additionalInformation: 1,
      },
    },
  );

  return NextResponse.json({ id: product._id.toString() });
}

export async function DELETE(request: Request) {
  const session = await auth();

  if (session?.user?.role !== "admin") {
    return NextResponse.json(
      { error: "Admin access is required to delete a product." },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => null)) as { id?: string } | null;
  const id = typeof body?.id === "string" ? body.id.trim() : "";

  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(
      { error: "A valid product id is required." },
      { status: 400 },
    );
  }

  await connectMongoose();

  const product = await Product.findByIdAndDelete(id);

  if (!product) {
    return NextResponse.json({ error: "Product was not found." }, { status: 404 });
  }

  invalidateCatalogProduct(id.toLowerCase());
  return NextResponse.json({ id });
}
