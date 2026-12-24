import { auth } from "@/admin-auth";
import { signProductImageUpload } from "@/lib/cloudinary";

export async function POST(request: Request) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return Response.json({ error: "Sign in as an admin to upload product photos." }, { status: 403 });
  }
  const input = await request.json().catch(() => null);
  if (typeof input?.label !== "string" || typeof input?.size !== "string") {
    return Response.json({ error: "Choose a product and size for the photo." }, { status: 400 });
  }
  try {
    return Response.json(signProductImageUpload(input.label, input.size));
  } catch {
    return Response.json({ error: "Check the server’s Cloudinary upload settings." }, { status: 500 });
  }
}
