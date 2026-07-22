import { put, del, list } from '@vercel/blob';

// Allowed academic file types
export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/zip',
  'application/x-zip-compressed',
];

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB per file

export function validateFile(mimeType: string, size: number) {
  const errors: string[] = [];
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    errors.push(`File type "${mimeType}" is not permitted.`);
  }
  if (size > MAX_FILE_SIZE_BYTES) {
    errors.push(`File exceeds the 50MB size limit.`);
  }
  if (size <= 0) {
    errors.push('File appears to be empty.');
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Sanitizes a filename to prevent path traversal / injection in blob pathnames.
 */
export function sanitizeFilename(name: string) {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .slice(0, 180);
}

export async function uploadToBlob(file: File, userId: string) {
  const safeName = sanitizeFilename(file.name);
  const pathname = `uploads/${userId}/${Date.now()}-${safeName}`;

  const blob = await put(pathname, file, {
    access: 'public',
    addRandomSuffix: true,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });

  return { url: blob.url, pathname: blob.pathname };
}

export async function deleteFromBlob(pathname: string) {
  await del(pathname, { token: process.env.BLOB_READ_WRITE_TOKEN });
}

export async function listBlobUsage(prefix: string) {
  return list({ prefix, token: process.env.BLOB_READ_WRITE_TOKEN });
}
