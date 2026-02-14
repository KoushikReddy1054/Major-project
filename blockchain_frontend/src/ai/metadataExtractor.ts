export interface FileMetadata {
  fileName: string;
  fileType: string;
  fileSizeKB: number;
  createdAt: number | null;
  modifiedAt: number | null;
  lastAccessedAt: number | null;
  software: string | null;
}

/**
 * Extract forensic metadata from uploaded file
 */
export async function extractMetadata(file: File): Promise<FileMetadata> {
  const fileSizeKB = Math.round(file.size / 1024);

  const createdAt =
    (file as any).lastModifiedDate instanceof Date
      ? (file as any).lastModifiedDate.getTime()
      : null;

  const modifiedAt = file.lastModified ? file.lastModified : null;

  // Browser limitation: access time & software often unavailable
  const lastAccessedAt = null;
  const software = null;

  return {
    fileName: file.name,
    fileType: file.type || "unknown",
    fileSizeKB,
    createdAt,
    modifiedAt,
    lastAccessedAt,
    software,
  };
}
