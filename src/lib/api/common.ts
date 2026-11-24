export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003"
).replace(/\/+$/, "");

export function responseMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object" || !("message" in data)) return fallback;

  if (typeof data.message === "string" && data.message.trim()) return data.message;
  if (Array.isArray(data.message)) {
    const message = data.message
      .filter((value: unknown): value is string => typeof value === "string")
      .join(" ");
    if (message) return message;
  }

  return fallback;
}
