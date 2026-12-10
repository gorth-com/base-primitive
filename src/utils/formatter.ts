import { detectResponseType, jsonParse } from "@better-fetch/fetch";
import type { ResponseType } from "@/utils/interface";
import { absoluteUrlSchema, httpUrlSchema } from "@/utils/schema";

export function formatUserInitials(name: string) {
  if (!name.trim()) {
    return "VA";
  }

  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U"
  );
}

function appendQuery(search: URLSearchParams, key: string, value: unknown) {
  if (value == null) return;
  if (value instanceof Date) search.append(key, value.toISOString());
  else if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      const suffix = entry !== null && typeof entry === "object" ? index : "";
      appendQuery(search, `${key}[${suffix}]`, entry);
    });
  } else if (typeof value === "object") {
    for (const [child, entry] of Object.entries(value))
      appendQuery(search, `${key}[${child}]`, entry);
  } else search.append(key, String(value));
}

export function formatRequestUrl(
  url: string | URL,
  baseURL?: string | null,
  query?: unknown,
): URL {
  const location = globalThis.location?.href;
  const value = String(url);
  const base = baseURL
    ? httpUrlSchema.parse(new URL(baseURL, location))
    : location;
  let path = value;
  if (
    base instanceof URL &&
    !absoluteUrlSchema.safeParse(value).success &&
    !value.startsWith("//")
  ) {
    if (!base.pathname.endsWith("/")) base.pathname += "/";
    base.search = "";
    base.hash = "";
    if (path.startsWith("/")) path = path.slice(1);
  }

  const target = httpUrlSchema.parse(new URL(path, base));
  for (const [key, entry] of Object.entries(query ?? {}))
    appendQuery(target.searchParams, key, entry);
  return target;
}

export async function readResponseBody(
  response: Response,
  type: ResponseType,
): Promise<unknown> {
  if (!response.body) return null;
  if (type === "content-type") type = detectResponseType(response);
  if (type === "stream") return response.body;
  if (type === "array-buffer") return response.arrayBuffer();
  if (type === "blob") return response.blob();
  const text = await response.text();
  return type === "json" ? (jsonParse(text) as unknown) : text;
}

export function validateResponseByteLimit(maxResponseBytes?: number): void {
  if (
    maxResponseBytes !== undefined &&
    (!Number.isSafeInteger(maxResponseBytes) || maxResponseBytes < 0)
  )
    throw new RangeError("maxResponseBytes must be a non-negative safe integer");
}

export function limitResponseBytes(
  response: Response,
  maxResponseBytes?: number,
): Response {
  validateResponseByteLimit(maxResponseBytes);
  if (maxResponseBytes === undefined || !response.body) return response;

  let bytes = 0;
  const body = response.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytes += chunk.byteLength;
        if (bytes > maxResponseBytes)
          throw new RangeError("Response exceeds maxResponseBytes");
        controller.enqueue(chunk);
      },
    }),
  );
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

export function unwrapResponseData<T = unknown>(
  payload: unknown,
  unwrap: boolean,
): T {
  if (unwrap && payload !== null && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

/** @deprecated Use unwrapResponseData. */
export { unwrapResponseData as unwrapResponse };

export function isAuthenticationRequest({ url }: { url: string }) {
  const { pathname } = formatRequestUrl(url, "https://caller.invalid");
  return pathname === "/auth" || pathname.startsWith("/auth/");
}

export function getErrorMessage(details: unknown) {
  if (typeof details === "string" && details.trim()) return details;
  if (!details || typeof details !== "object") return undefined;

  const payload = details as Record<string, unknown>;
  const nestedError = payload.error;

  if (typeof payload.message === "string" && payload.message.trim()) {
    return payload.message;
  }
  if (
    typeof payload.error_description === "string" &&
    payload.error_description.trim()
  ) {
    return payload.error_description;
  }
  if (typeof nestedError === "string" && nestedError.trim()) {
    return nestedError;
  }
  if (nestedError && typeof nestedError === "object") {
    const nestedMessage = (nestedError as Record<string, unknown>).message;
    if (typeof nestedMessage === "string" && nestedMessage.trim()) {
      return nestedMessage;
    }
  }

  return undefined;
}

export function getErrorCode(details: unknown) {
  if (!details || typeof details !== "object") return undefined;

  const payload = details as Record<string, unknown>;
  if (typeof payload.code === "string") return payload.code;
  if (typeof payload.error === "string") return payload.error;

  return undefined;
}

export function resolveToastMessage<TValue>(
  value: string | ((input: TValue) => string) | undefined,
  input: TValue,
) {
  return typeof value === "function" ? value(input) : value;
}
