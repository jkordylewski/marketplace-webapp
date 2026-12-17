import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

/**
 * Isolates image storage behind one module so the backing service (R2
 * today) can be swapped for another S3-compatible provider later without
 * touching callers. R2 speaks the S3 API, so the standard AWS SDK works
 * against it unmodified -- just pointed at Cloudflare's endpoint.
 */
const client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export async function uploadListingImage(file: File): Promise<string> {
  const key = `listings/${crypto.randomUUID()}-${file.name}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  await client.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: file.type || "application/octet-stream",
    }),
  );

  return `${process.env.R2_PUBLIC_URL}/${key}`;
}
