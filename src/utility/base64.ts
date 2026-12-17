// utils/base64.ts
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

export const encodeBase64 = (text: string): string =>
  bytesToBase64(new TextEncoder().encode(text));

export const decodeBase64 = (base64: string): string =>
  new TextDecoder().decode(base64ToBytes(base64));
