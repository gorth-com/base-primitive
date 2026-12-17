# @gorth-com/primitive

React UI components, Tailwind CSS themes, layouts, hooks, and TanStack integrations for the **gorth-io** ecosystem.

| Includes                        | Public imports                                             |
| ------------------------------- | ---------------------------------------------------------- |
| Base components                 | `@gorth-com/primitive/base/*`                              |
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

The `base/*` entry points use the custom component when available and re-export
the matching UI component for the rest of the catalog. Import compound
components and their hooks from the same entry point, such as `base/sidebar`.

```tsx
import { Button } from "@gorth-com/primitive/base/button";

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

## HTTP caller and query fetcher

`@gorth-com/primitive/utils/caller` provides a React-free Better Fetch transport
for the browser and server. `caller` returns parsed data and throws
`BetterFetchError` on unsuccessful HTTP responses. `transport` returns the
upstream Web Response, including status and headers, without consuming its body.
Use `query` for query strings and `maxResponseBytes` for streamed size limits.
Use `responseType: "array-buffer"` for binary buffers or `"content-type"` for
Better Fetch content detection. Public HTTP and query types live in `utils/interface`.
The app supplies the destination, credentials and redirect policy.

```ts
import { transport } from "@gorth-com/primitive/utils/transport";

export function GET() {
  return transport({
    url: "https://upstream.example/user",
    method: "GET",
    redirect: "manual",
    cache: "no-store",
  });
}
```

`@gorth-com/primitive/utils/fetcher` uses that transport with TanStack Query,
app-owned session retry, schema parsing and toast notifications.

```tsx
"use client";

import { createFetcher } from "@gorth-com/primitive/utils/fetcher";

export const { fetcher, http, createQuery, createMutation } =
  createFetcher();

export const useUser = createQuery<{ name: string }, void>({
  queryKey: ["user"],
  query: { url: "/user" },
});
```

Use `QueryClientProvider` from `@gorth-com/primitive/cores/tanstack/query`.
Mount `Toaster` or inject `notify`. Browser queries default to same-origin
credentials. To customize transport, supply `defaults.customFetchImpl` or
inject a `client` implementing the `transport` signature. A
`responseHandler` callback receives the native Web Response. To customize session
refresh, inject `withAuthRetry` and honor its `enabled` argument.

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
