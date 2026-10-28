import "server-only";
import { cookies } from "next/headers";

export const ACCESS_TOKEN_COOKIE = "access_token";

type ParsedCookie = { name: string; value: string; maxAge?: number };

function parseSetCookie(header: string): ParsedCookie {
  const [pair = "", ...attributes] = header.split(";");
  const separator = pair.indexOf("=");
  const maxAge = attributes
    .map((attribute) => attribute.trim().split("="))
    .find(([key]) => key?.toLowerCase() === "max-age")?.[1];

  return {
    name: pair.slice(0, separator).trim(),
    value: decodeURIComponent(pair.slice(separator + 1).trim()),
    maxAge:
      maxAge && Number.isFinite(Number(maxAge)) ? Number(maxAge) : undefined,
  };
}

type SessionOptions = {
  persistent?: boolean;
};

export async function storeSession(
  apiHeaders: Headers,
  { persistent = true }: SessionOptions = {},
) {
  const session = apiHeaders
    .getSetCookie()
    .map(parseSetCookie)
    .find((cookie) => cookie.name === ACCESS_TOKEN_COOKIE);

  if (!session?.value) {
    console.error(
      `[api] Expected the API to set an "${ACCESS_TOKEN_COOKIE}" cookie, but it did not.`,
    );
    return;
  }

  const cookieStore = await cookies();
  cookieStore.set(ACCESS_TOKEN_COOKIE, session.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: persistent ? session.maxAge : undefined,
  });
}

export async function getAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
}
