import { put } from "@vercel/blob";

/**
 * Upload an image to Vercel Blob storage.
 *
 * Security:
 * - Uses a server-side token (BLOB_READ_WRITE_TOKEN) so the client never
 *   sees storage credentials.
 * - Files are stored as private by default; serve via signed URLs later.
 */
export async function uploadImage(params: {
  file: File;
  keyPrefix: string;
}): Promise<string> {
  const { file, keyPrefix } = params;
  const ext = file.type.split("/")[1] || "jpg";
  const pathname = `${keyPrefix}/${Date.now()}.${ext}`;

  const blob = await put(pathname, file, {
    access: "private",
  });

  // blob.url is the full URL; you can store either url or pathname.
  return blob.url;
}

