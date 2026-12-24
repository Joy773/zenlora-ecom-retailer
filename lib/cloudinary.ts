import { v2 as cloudinary } from "cloudinary";
import { randomBytes } from "node:crypto";

function cloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary is not configured");
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  return cloudinary;
}

function filenamePart(value: string, limit: number) {
  return Array.from(value.normalize("NFKC").toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-"))
    .slice(0, limit).join("").replace(/^-+|-+$/g, "");
}

export function signProductImageUpload(label: string, size: string) {
  const client = cloudinaryConfig();
  const publicId = [filenamePart(label, 64) || "product", filenamePart(size, 24), randomBytes(16).toString("hex")]
    .filter(Boolean).join("-");
  const fields = client.utils.sign_request({
    timestamp: Math.floor(Date.now() / 1000),
    public_id: publicId,
    folder: "zenlora/products",
    format: "webp",
    overwrite: "false",
  });
  return { url: client.utils.api_url("upload", { resource_type: "image" }), fields };
}

export async function uploadProductImage(file: File, product: {
  id: string; name: string; seoSlug: string; size: string; position: number;
}) {
  const client = cloudinaryConfig();
  const buffer = Buffer.from(await file.arrayBuffer());
  const slug = filenamePart(product.seoSlug, 64) || filenamePart(product.name, 64) || "product";
  const publicId = [
    slug, product.id, filenamePart(product.size, 24),
    String(product.position).padStart(2, "0"), randomBytes(8).toString("hex"),
  ].filter(Boolean).join("-");

  const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      { folder: "zenlora/products", public_id: publicId, overwrite: false, resource_type: "image", format: "webp" },
      (error, uploaded) => {
        if (error || !uploaded) {
          reject(error ?? new Error("Image upload failed"));
          return;
        }
        resolve(uploaded);
      },
    );

    stream.end(buffer);
  });

  return { url: result.secure_url, publicId: result.public_id };
}

export async function deleteProductImages(publicIds: string[]) {
  if (!publicIds.length) return;
  const client = cloudinaryConfig();
  await Promise.allSettled(publicIds.map((publicId) => client.uploader.destroy(publicId)));
}
