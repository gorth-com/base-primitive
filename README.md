# @gorth-com/primitive

React UI components, Tailwind CSS themes, layouts, hooks, and TanStack integrations for the **gorth-io** ecosystem.

| Includes                        | Public imports                                             |
| ------------------------------- | ---------------------------------------------------------- |
| Custom components               | `@gorth-com/primitive/custom/*`                            |
| Default components and patterns | `@gorth-com/primitive/default/*`, `pattern/*`              |
| Layouts, providers, and hooks   | `@gorth-com/primitive/layouts/*`, `providers/*`, `hooks/*` |
| TanStack, icons, and utilities  | `@gorth-com/primitive/cores/*`, `utils/*`                  |
| Shared styles and assets        | `@gorth-com/primitive/globals.css`, `assets/*`             |

## Installation

Use Node.js 24 and install from the npm registry with Bun:

```bash
bun add @gorth-com/primitive
```

React and React DOM are peer dependencies. Next.js integrations additionally use
the optional Next.js and next-themes peers.

Example dependency declaration (`0.0.0` is a demo version; replace it with an available release):

```json
{
  "dependencies": {
    "@gorth-com/primitive": "0.0.0"
  }
}
```

## Usage

Import Tailwind once, then import the shared stylesheet. Primitive
registers its own component sources and build output, so consumers do not need a `node_modules`
`@source` path:

```css
@import "tailwindcss";
@import "@gorth-com/primitive/globals.css";

@source "../**/*.{ts,tsx}";
```

```tsx
import { Button } from "@gorth-com/primitive/custom/button";

export function Demo() {
  return <Button>Click me</Button>;
}
```

## Action progress in Next.js

`ApplicationProvider` includes action progress automatically. `ApplicationLayout`
already mounts that provider, so applications do not need another progress wrapper.

```tsx
"use client";

import { Button } from "@gorth-com/primitive/custom/button";
import { useProgress } from "@gorth-com/primitive/hooks/use-progress";

export function SaveButton({ save }: { save: () => Promise<void> }) {
  const { pending, run } = useProgress();
  return (
    <Button
      disabled={pending}
      onClick={() =>
        void run(save, {
          errorMessage: "Unable to save. Please try again.",
        })
      }
    >
      Save
    </Button>
  );
}
```

The hook exposes `start`, `stop`, `pending`, `run`, `finish`, and `fail`.
Actions share an immediate lock across consumers. Normal successful work finishes
automatically; `{ keepUntilNavigation: true }` keeps progress and the lock until
the pathname changes or the browser restores the page from its Back/Forward cache.
Errors finish progress, show a generic or explicitly supplied toast message, and
optionally call `onError`. Raw exception details are not shown in the toast.
Late results from an older action cannot stop or report errors for a newer action.

This hook uses Next navigation and requires the Next `ApplicationProvider`.
The existing `cores/progress/next` export remains the unmodified BProgress API for
low-level navigation integration. Import the action hook through `hooks/use-progress`.

## Development

```bash
bun install --frozen-lockfile
bun run build
bun run dev
```

## Caller and fetcher

HTTP helpers support application-owned clients, authentication retry policies,
and notifications without reading application environment variables.

### Browser and Electron renderer

```tsx
"use client";

import { createCaller } from "@gorth-com/primitive/utils/caller";

export const { caller, http, createQueryService, createMutationService } =
  createCaller({
    // Optional: inject the app's existing refresh coordinator. The package
    // does not read environment variables, configure SSO or store tokens.
    // withAuthRetry,
    // Electron: defaults: { adapter: "xhr" },
  });

export const useUser = createQueryService<{ name: string }, void>({
  queryKey: ["user"],
  query: { url: "/user" },
});
```

Wrap query hooks in `QueryClientProvider` from
`@gorth-com/primitive/cores/tanstack/query`. Mount `Toaster` from
`@gorth-com/primitive/custom/toast` for default notifications, or pass `notify`
to integrate an app's own toaster. A no-op `notify` disables notifications.

- `caller`, `http`, `useCallerQuery`, `useCallerMutation`,
  `createQueryService`, `createMutationService`, `useQuery` and `useMutation`
  retain the app utility API. `useQuery`/`useMutation` are definition helpers,
  not the TanStack hooks.
- Optional `schema` accepts Zod 3/4's `parseAsync` contract. Import Zod from
  the app's existing dependency; Primitive does not depend on Structure.
- Defaults are same-origin requests with credentials. Each `createCaller`
  has its own Axios client, configuration and auth/notification adapters.
- `client` reuses an app-owned Axios instance; `defaults` configures a newly
  created instance. Request options override those defaults. `baseURL: null`
  clears a configured base URL for a same-origin request.
- `withAuthRetry(request, getStatus, enabled)` is app-owned. By default there
  is **no automatic refresh/retry**. With an adapter, `auth: false` and
  `/auth` requests pass `enabled: false`; `isAuthRequest` customizes that policy.
  The app must honor this flag and restrict retries to its intended origins.
- For Electron, explicitly use `defaults: { adapter: "xhr" }` to keep the
  Chromium networking path, even when cache/fetch-style options are supplied.
- `caller` and `http` can also be imported directly for unconfigured,
  same-origin usage. Avoid putting per-user secrets into shared defaults.

### Server / Next.js Route Handler

```ts
import { fetcher, toWebResponse } from "@gorth-com/primitive/utils/fetcher";

export async function GET() {
  const response = await fetcher({
    url: "https://upstream.example/user",
    method: "GET",
    redirect: "manual",
    validateStatus: () => true,
  });
  return toWebResponse(response);
}
```

Fetcher uses Axios and has no React, toast, Next.js or authentication imports.
Apps supply upstream URLs, credentials and authorization headers. Axios
rejects non-2xx responses by default; use `validateStatus` when forwarding
upstream errors or redirects. `toWebResponse` preserves status, headers and
binary data, with empty bodies for 204/205/304. This utility is for buffered
payloads, not Node streams. `redirect: "manual"`/`"error"` disable Node Axios
redirect following; browser transports follow their browser redirect rules.
Axios cache headers are not Next.js Data Cache or revalidation support.

### Verification

```bash
bun run build
bun run typecheck
bun run test
```

Build first: the public-export tests consume `dist`, like an installed app.
Publish the package and update consumers before using new exports outside this repository.

## Related packages

- [@gorth-com/structure](https://www.npmjs.com/package/@gorth-com/structure): HTTP, authentication coordination, and data infrastructure.
- [@gorth-com/principle](https://www.npmjs.com/package/@gorth-com/principle): backend middleware and server integrations.
