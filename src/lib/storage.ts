import { put } from "@vercel/blob";

/**
 * Isolates image storage behind one module so the backing service (Vercel
 * Blob today) can be swapped for S3/R2 later without touching callers.
 */
export async function uploadListingImage(file: File): Promise<string> {
  const blob = await put(`listings/${crypto.randomUUID()}-${file.name}`, file, {
    access: "public",
    addRandomSuffix: false,
  });
  return blob.url;
}
