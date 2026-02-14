interface MetadataSnapshot {
  fileSize: number;
  mimeType: string;
  width?: number;
  height?: number;
  createdAt?: string;
}

export function detectMetadataAnomaly(
  snapshots: MetadataSnapshot[]
): {
  suspicious: boolean;
  reasons: string[];
} {
  if (snapshots.length < 2) {
    return { suspicious: false, reasons: [] };
  }

  const reference = snapshots[0];
  const reasons: string[] = [];

  for (const snap of snapshots.slice(1)) {
    if (snap.fileSize !== reference.fileSize) {
      reasons.push("File size mismatch across domains");
    }

    if (snap.mimeType !== reference.mimeType) {
      reasons.push("MIME type mismatch detected");
    }

    if (
      snap.width &&
      reference.width &&
      snap.width !== reference.width
    ) {
      reasons.push("Image width mismatch");
    }

    if (
      snap.height &&
      reference.height &&
      snap.height !== reference.height
    ) {
      reasons.push("Image height mismatch");
    }
  }

  return {
    suspicious: reasons.length > 0,
    reasons,
  };
}
