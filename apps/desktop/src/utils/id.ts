/** Generate a unique UUID v4 using the native Web Crypto API. */
export function createId(): string {
  return crypto.randomUUID();
}
