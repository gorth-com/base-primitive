import { BetterFetchError } from "@better-fetch/fetch";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { caller, callResponse } from "@/utils/caller";
import {
  createFetcher,
  createMutation,
  createQuery,
} from "@/utils/fetcher";

describe("Better Fetch transport", () => {
  it("exports query and mutation factories with the app definition shape", () => {
    const accountSessionsQueryKey = ["account", "sessions"] as const;
    const useAccountSessions = createQuery<unknown[], void>({
      queryKey: accountSessionsQueryKey,
      query: { url: "/auth/list-sessions" },
    });
    const useRevokeSessionMutation = createMutation<null, string>({
      query: (token) => ({
        url: "/auth/revoke-session",
        method: "POST",
        baseURL: null,
        credentials: "include",
        auth: false,
        body: { token },
      }),
      invalidates: [accountSessionsQueryKey],
    });

    expect(useAccountSessions).toBeTypeOf("function");
    expect(useRevokeSessionMutation).toBeTypeOf("function");
  });

  it("keeps raw redirect responses and preserves the request options", async () => {
    const upstream = new Response("upstream", {
      status: 307,
      headers: { location: "/new", "set-cookie": "session=example" },
    });
    const response = await callResponse({
      url: "/items",
      baseURL: "https://example.test/internal",
      query: { tags: ["one", "two"], missing: null },
      redirect: "manual",
      async customFetchImpl(input, init) {
        const url = new URL(String(input));
        expect(url.pathname).toBe("/internal/items");
        expect(url.searchParams.getAll("tags[]")).toEqual(["one", "two"]);
        expect(url.searchParams.has("missing")).toBe(false);
        expect(init?.redirect).toBe("manual");
        return upstream;
      },
    });
    expect(response).toBe(upstream);
    expect(response.bodyUsed).toBe(false);
    expect(response.headers.get("set-cookie")).toBe("session=example");
    expect(await response.text()).toBe("upstream");
  });

  it("preserves binary data and limits bytes read", async () => {
    const bytes = new Uint8Array([0, 255, 1]);
    const options = {
      url: "https://example.test/file",
      responseType: "array-buffer" as const,
      customFetchImpl: async () => new Response(bytes),
    };
    const response = await caller<ArrayBuffer>(options);
    expect(new Uint8Array(response)).toEqual(bytes);
    await expect(caller({ ...options, maxResponseBytes: 2 })).rejects.toThrow(
      "Response exceeds maxResponseBytes",
    );
  });

  it("passes an already encoded signed URL through unchanged", async () => {
    const url = "https://example.test/a%2Fb?key=a%2fb&name=a+b";
    await callResponse({
      url,
      async customFetchImpl(input) {
        expect(String(input)).toBe(url);
        return new Response(null, { status: 204 });
      },
    });
  });

  it("rejects unsupported URLs before calling the transport", async () => {
    const customFetchImpl = vi.fn();
    for (const url of ["file:///tmp/file", "https://user@example.test/file"]) {
      await expect(callResponse({ url, customFetchImpl })).rejects.toThrow();
    }
    expect(customFetchImpl).not.toHaveBeenCalled();
  });

  it("uses Better Fetch HTTP errors and preserves the payload", async () => {
    const request = caller({
      url: "https://example.test/file",
      customFetchImpl: async () =>
        Response.json({ error: "not_found" }, { status: 404 }),
    });
    await expect(request).rejects.toBeInstanceOf(BetterFetchError);
    await expect(request).rejects.toMatchObject({
      status: 404,
      error: { error: "not_found" },
    });
  });

  it("uses content-type detection or passes a raw Response to a handler", async () => {
    const { fetcher } = createFetcher({
      defaults: {
        baseURL: "https://example.test",
        customFetchImpl: async () =>
          new Response("123", { headers: { "Content-Type": "text/plain" } }),
      },
    });
    await expect(
      fetcher({ url: "/text", responseType: "content-type" }),
    ).resolves.toBe("123");
    await expect(
      fetcher({ url: "/text", responseHandler: (response) => response.text() }),
    ).resolves.toBe("123");
  });

  it("keeps the mutation request options and validates after unwrapping", async () => {
    vi.stubGlobal("location", { href: "https://app.example.test/settings" });
    try {
      const { fetcher } = createFetcher({
        defaults: {
          baseURL: "https://configured.example.test",
          async customFetchImpl(input, init) {
            expect(String(input)).toBe(
              "https://app.example.test/auth/revoke-session",
            );
            expect(init?.credentials).toBe("include");
            expect(JSON.parse(String(init?.body))).toEqual({
              token: "example",
            });
            return Response.json({ data: { done: true } });
          },
        },
        withAuthRetry(request, _getStatus, enabled) {
          expect(enabled).toBe(false);
          return request();
        },
      });
      await expect(
        fetcher({
          url: "/auth/revoke-session",
          method: "POST",
          baseURL: null,
          credentials: "include",
          auth: false,
          body: { token: "example" },
          schema: z.object({ done: z.boolean() }),
        }),
      ).resolves.toEqual({ done: true });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("passes HTTP status to session retry and validates the unwrapped payload", async () => {
    let calls = 0;
    const { fetcher } = createFetcher({
      defaults: {
        baseURL: "https://example.test",
        async customFetchImpl() {
          if (++calls === 1)
            return Response.json({ error: "session_expired" }, { status: 401 });
          return Response.json({ data: { name: "Gorth" } });
        },
      },
      async withAuthRetry(request, getStatus, enabled) {
        try {
          return await request();
        } catch (error) {
          expect(enabled).toBe(true);
          expect(getStatus(error)).toBe(401);
          return request();
        }
      },
    });
    await expect(
      fetcher({
        url: "/user",
        schema: {
          async parseAsync(payload) {
            expect(payload).toEqual({ name: "Gorth" });
            return payload;
          },
        },
      }),
    ).resolves.toEqual({ name: "Gorth" });
    expect(calls).toBe(2);
  });
});
