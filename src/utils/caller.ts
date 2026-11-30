import { betterFetch, BetterFetchError } from "@better-fetch/fetch";
import {
  formatRequestUrl,
  limitResponseBytes,
  readResponseBody,
} from "@/utils/formatter";
import type { CallerOptions, CallerResponseType } from "@/utils/interface";

/** Run the Better Fetch request lifecycle without consuming the upstream body. */
export async function callResponse<Body, Query>({
  url,
  baseURL,
  query,
  timeout,
  maxResponseBytes,
  signal,
  ...options
}: CallerOptions<Body, Query>): Promise<Response> {
  const target = formatRequestUrl(url, baseURL, query);
  const deadline =
    timeout === undefined || timeout === 0
      ? undefined
      : AbortSignal.timeout(timeout);
  const requestSignal =
    deadline && signal
      ? AbortSignal.any([signal, deadline])
      : (deadline ?? signal);
  const headers = new Headers(options.headers);
  let body: unknown = options.body;
  if (typeof body === "number" || typeof body === "boolean") {
    if (!headers.has("Content-Type"))
      headers.set("Content-Type", "application/json");
    body = JSON.stringify(body);
  }

  let upstream: Response | undefined;
  await betterFetch(target.href, {
    ...options,
    body,
    headers,
    signal: requestSignal,
    ...(body instanceof ReadableStream ? { duplex: "half" } : {}),
    onRequest(context) {
      context.url = target;
    },
    onResponse({ response }) {
      upstream = response;
      // The SDK parses its hook result. Keep the actual Web Response unread.
      return new Response(null, { status: 204 });
    },
  });
  if (!upstream) throw new Error("Better Fetch did not produce a response");
  return limitResponseBytes(upstream, maxResponseBytes);
}

export async function requireOkResponse(response: Response): Promise<void> {
  if (!response.ok) {
    throw new BetterFetchError(
      response.status,
      response.statusText,
      await readResponseBody(response, "json"),
    );
  }
}

export async function caller<
  Data = unknown,
  Body = unknown,
  Query = Record<string, unknown>,
>({
  responseType = "json",
  ...options
}: CallerOptions<Body, Query> & {
  responseType?: CallerResponseType;
}): Promise<Data> {
  const response = await callResponse(options);
  await requireOkResponse(response);
  return (await readResponseBody(response, responseType)) as Data;
}
