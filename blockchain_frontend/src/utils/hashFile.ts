import { sha256 } from "ethereum-cryptography/sha256";
import { toHex } from "ethereum-cryptography/utils";

export async function hashFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const hashBytes = sha256(bytes);
  return toHex(hashBytes);
}
