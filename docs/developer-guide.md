# NDTV Profit — Developer Guide

> Authoritative reference for every developer (and AI agent) working in this codebase.
> Based on `AGENTS.md`, `.claude/context/`, and `docs/`. Read before writing any code.

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js App Router | ^16.x |
| UI Library | React | 19.1.0 |
| Language | TypeScript (strict mode) | ^5 |
| Styling | SCSS + CSS Modules | sass ^1.86 |
| Client State | Redux Toolkit + react-redux | ^2.6 / ^9.2 |
| Server State | Next.js ISR + SWR cache | swr ^2.3 |
| Icons | @remixicon/react | ^4.6 |
| Charts | Highcharts + highcharts-react-official | ^12.5 |
| Analytics | GTM via @next/third-parties | ^16.1 |
| Node | Node.js | >=22.14.0 |

---

## Non-Negotiable Rules

These rules apply to every file. Breaking them blocks merge.

1. **All upstream URLs from `HOST_CONST`** (`src/lib/constants/host.ts`). Never hardcode a hostname.
2. **No hardcoded strings in any component or page.** Every string — API paths, UI labels, headings, button text, column headers, chart series names — must live in `src/lib/constants/*.ts`. API paths → `API_CONST`. Hosts → `HOST_CONST`. Routes → `PATH`. Page SEO → `PAGE_METADATA`. Feature copy → its own constants file. Never define a string constant inside a component or page file. Never write a string literal directly in JSX.
3. **All internal routes from `PATH`** (`src/lib/constants/routes.ts`). Never hardcode a Next.js route.
4. **Highcharts data via `graphUtils.ts`** — always `toISTChartPoints` / `toISTNormalizedPoints` / `buildISTpriceMap`. Never use `timezoneOffset` config.
5. **No `'use client'` by default** — Server Components unless hooks / browser APIs / event handlers are required.
6. **No `<Suspense fallback={null}>`** — always provide a real skeleton component. Empty fallback causes CLS.
7. **Stock URLs via `toStockSlug(name, symbol)`** (`src/lib/utils/stockSlug.ts`). Never construct manually.
   **Topic URLs via `toTopicSlug(name)`** (`src/lib/utils/topicSlug.ts`). Never use inline `toLowerCase/replace` chains.
8. **GPT script must always be `strategy="afterInteractive"`** — never change to `lazyOnload`. Two production outages resulted from this mistake.
9. **Every `generateMetadata` must include a canonical URL** via `alternates: { canonical: HOST_CONST.HOST_URL + path }`.
10. **No ads in embed / beeps / promo layouts** — ad slots exist only in `(main)`.
11. **Run Snyk after every `npm install`**: `snyk test && snyk code test`.
12. **Always use `<Link>` from `next/link`** — never bare `<a>` tags.
13. **Always present a full implementation plan and wait for confirmation** before writing code on any non-trivial task.

---

## Dev Setup

```bash
npm install
npm run dev          # Turbopack hot-reload, port 3000
npm run type-check   # tsc --noEmit — must pass (runs as pre-push hook)
npm run lint         # ESLint next/core-web-vitals
npm run test         # Vitest unit tests
```

Prettier: single quotes, 2-space indent, trailing commas (ES5), semicolons on.

Import order (enforced by ESLint):
1. React / Next
2. Third-party packages
3. `@/` aliases
4. Relative imports
5. CSS imports

---

## Project Structure

```
src/
├── app/
│   ├── (main)/          # All public pages — full layout (nav, footer, GTM, ads)
│   │   ├── (dynamic)/   # Catch-all [slug] — section + story pages
│   │   ├── (non-data-pages)/  # Standalone pages: search, the-latest, all-ipos-news…
│   │   ├── (static)/    # Static info pages
│   │   ├── markets/     # /markets and sub-routes
│   │   ├── stocks/      # /stocks/[slug]
│   │   └── layout.tsx   # Root layout — html/body/Nav/Footer/GTM/Ads/Redux
│   ├── (promo)/         # /lite/* — lightweight, no GTM, no ads
│   ├── (beeps)/         # /beeps — own layout, no ads
│   ├── (embed)/         # /embed/* /widget/* /webkit/* — embed channels
│   └── api/v2/          # All BFF Route Handlers
│
├── components/
│   ├── base/            # Primitives: Button, GenericTitle, EmptyState…
│   ├── common/          # Shared: Ads, Auth, ShareMenu, StoriesWithImage…
│   ├── templates/       # Page-level compositions (one per page type)
│   └── HOC/             # Wrappers: ReduxProvider, ErrorBoundary, ServiceWorker
│
├── lib/
│   ├── api/             # Typed server-side fetch functions, one file per domain
│   │   └── core/        # serverFetch / clientFetch / swrFetcher
│   ├── ads/             # ad-path.ts, gpt.ts
│   ├── constants/       # HOST_CONST, API_CONST, PATH, PAGE_METADATA, colors…
│   ├── hooks/           # useMarketSWR, useDeviceType, useInView, useAuthStore…
│   └── utils/           # graphUtils, stockSlug, topicSlug, seoMetadata…
│
├── store/               # Redux store + slices
├── styles/              # Global SCSS: colors, theme, mixins, typography
└── data/                # Auto-generated JSON maps — do not edit by hand
```

Path alias: `@/` maps to `src/`. Always use it.

---

## Routing Architecture

| Route Group | URL Paths | Layout Features |
|---|---|---|
| `(main)` | Everything except /lite, /beeps, /embed, /widget | GTM, Navigation, Footer, Ads, ClientWrapper, Redux |
| `(promo)` | `/lite/*` | Lightweight — no GTM, no ads, no nav |
| `(beeps)` | `/beeps/*` | Dark theme, Beeps-specific layout, no ads |
| `(embed)` | `/embed/*` `/widget/*` `/webkit/*` | Minimal, EmbedThemeController, no ads |

### Adding a New Page

For a standalone public page `/my-feature`:
1. Create the page: `src/app/(main)/(non-data-pages)/my-feature/page.tsx`
2. Add SEO strings to `PAGE_METADATA` in `src/lib/constants/metadata.ts`
3. Add the route to `PATH` in `src/lib/constants/routes.ts`

```typescript
// src/app/(main)/(non-data-pages)/my-feature/page.tsx
import type { Metadata } from 'next';
import { generatePageMetadata } from '@/lib/api/generatePageMetadata';
import { HOST_CONST } from '@/lib/constants/host';
import { PAGE_METADATA, PATH } from '@/lib/constants/metadata';
import MyFeatureTemplate from '@/components/templates/MyFeature';

export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({
    title: PAGE_METADATA.MY_FEATURE.title,
    description: PAGE_METADATA.MY_FEATURE.description,
    canonical: `${HOST_CONST.HOST_URL}${PATH.MY_FEATURE}`,
  });
}

export default async function MyFeaturePage() {
  return <MyFeatureTemplate />;
}
```

---

## Component Layers

| Layer | Path | Purpose |
|---|---|---|
| `base` | `components/base/` | Low-level primitives. No business logic. |
| `common` | `components/common/` | Composed shared components. May have data logic. |
| `templates` | `components/templates/` | Full page layouts. One per page type. |
| `HOC` | `components/HOC/` | Higher-order wrappers: Redux, error boundary. |

Each component is a **folder-per-component**:

```
components/templates/MyFeature/
├── index.tsx
├── MyFeature.module.scss
└── MyFeature.type.ts   # (if types are needed by other files)
```

---

## TypeScript Rules

- Strict mode is on — no `any`. Use `unknown` + type guard at API boundaries.
- Define response types in the same `lib/api/{domain}.ts` file as the fetch function.
- Use `interface` for object shapes; `type` for unions and aliases.
- Props defined as `interface Props` at the top of the component file.

---

## React Patterns

### Server vs Client Components

Default to Server Components. Add `'use client'` only when `useState`, `useEffect`, browser APIs, or event handlers are required. Keep client components as leaf nodes — never make a parent client just because one child needs it; extract the child.

### Suspense

```typescript
// ❌ Banned — causes CLS
<Suspense fallback={null}>...</Suspense>

// ✅ Required — always provide a skeleton
<Suspense fallback={<MyFeatureSkeleton />}>...</Suspense>
```

### Images

Always use `next/image`. Add `unoptimized` for images from `c.ndtvimg.com` CDN.

```typescript
import Image from 'next/image';
<Image src={story.thumb_image} alt={story.title} fill className={styles.img} unoptimized />
```

### Links

```typescript
import Link from 'next/link';
<Link href={PATH.MARKETS}>Markets</Link>
```

### Icons

```typescript
import { RiArrowDownSLine } from '@remixicon/react';
<RiArrowDownSLine size={20} />
```

### Comments

Write no comments by default. Add one only when the *why* is non-obvious — a hidden constraint, a workaround, a subtle invariant. Never describe what the code does. Never reference a task or issue number in a comment.

---

## Constants — Critical

**Rule #2 (AGENTS.md): No hardcoded strings anywhere in components or pages.** Every string must live in a constants file.

| Resource | Constant Object | File |
|---|---|---|
| Upstream base URLs | `HOST_CONST` | `src/lib/constants/host.ts` |
| Upstream API paths | `API_CONST` | `src/lib/constants/api.ts` |
| Internal page routes | `PATH` | `src/lib/constants/routes.ts` |
| Page SEO title/description | `PAGE_METADATA` | `src/lib/constants/metadata.ts` |
| Feature UI copy | feature-specific constant | `src/lib/constants/{feature}.ts` |

```typescript
// ❌ Wrong — never write string literals in a component
<Link href="/markets">Markets</Link>
const url = 'https://www.ndtvprofit.com/markets';

// ✅ Correct
import { PATH } from '@/lib/constants/routes';
import { HOST_CONST } from '@/lib/constants/host';
<Link href={PATH.MARKET_PAGE}>Markets</Link>
const url = `${HOST_CONST.HOST_URL}${PATH.MARKET_PAGE}`;
```

---

## CSS Modules + SCSS

All component styles in `.module.scss` files. No inline `style=` except for JS-computed values. No hard-coded hex values — use CSS custom properties.

```scss
// MyFeature.module.scss
@use '@/styles/mixins.scss' as *;  // always first line

.container {
  background: var(--bg1-color);
  padding: 24px;

  @include mobile {
    padding: 16px;
  }
}
```

### Breakpoints — always use mixins

| Mixin | Breakpoint |
|---|---|
| `@include mobile` | max-width 767px |
| `@include tablet` | min-width 768px + pointer:fine |
| `@include desktop` | min-width 991px |
| `@include desktop-md` | min-width 1024px |
| `@include desktop-lg` | min-width 1281px |

### Design Tokens

| Variable | Light Value | Use For |
|---|---|---|
| `--font1-color` | #2b2b2b | Primary body text |
| `--font4-color` | #a5afb4 | Secondary / muted text |
| `--bg1-color` | #ffffff | Page / card backgrounds |
| `--bg4-color` | #f4f5f6 | Section / alternating backgrounds |
| `--border1` | #dadee1 | Borders, dividers |
| `--petrol-blue` | #006dd9 | Links, primary actions |
| `--negative-red` | #d01d51 | Negative values, brand red |
| `--positive-green` | #14c588 | Positive / gain values |
| `--premium-gold` | #ce9445 | Premium content |

---

## 3-Tier Data Flow

```
CLIENT path (live / user-specific)
  Client Component
    → useMarketSWR('/api/v2/markets/indices')
        → src/app/api/v2/markets/indices/route.ts  (BFF — validates & proxies)
            → fetchIndicesData()                    (lib/api/indices.ts)
                → serverFetch(HOST_CONST.MARKET_HOST_URL_V2 + API_CONST.INDICES)
                    → dataapi.ndtvprofit.com

SERVER path (SSR / ISR)
  Server Component
    → fetchIndicesData()
        → serverFetch(url, { revalidate: 60, tags: ['indices'] })
            → dataapi.ndtvprofit.com
```

**Client components never call external APIs directly.** They call BFF routes under `/api/v2/`. Server Components call `lib/api` functions directly.

---

## Server Fetching (ISR)

```typescript
// src/lib/api/my-feature.ts
import { serverFetch } from '@/lib/api/core';
import { HOST_CONST } from '@/lib/constants/host';
import { API_CONST } from '@/lib/constants/api';

export async function fetchMyData(): Promise<MyData> {
  return serverFetch<MyData>(
    `${HOST_CONST.CMS_HOST_URL}${API_CONST.MY_ENDPOINT}`,
    {
      revalidate: 60,           // ISR — revalidate every 60s
      tags: ['my-feature'],     // cache tag for on-demand invalidation
    }
  );
}
```

| Scenario | Pattern |
|---|---|
| Live / polling data | BFF Route Handler + `useMarketSWR` |
| Static / infrequent data | Server Component + `serverFetch` with ISR |
| Per-user data | BFF Route Handler (auth headers stay server-side) |

---

## BFF Route Handlers

```typescript
// src/app/api/v2/my-feature/route.ts
import { fetchMyData } from '@/lib/api/my-feature';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const param = req.nextUrl.searchParams.get('param');
  if (!param) {
    return NextResponse.json({ error: 'param required' }, { status: 400 });
  }
  try {
    const data = await fetchMyData(param);
    return new NextResponse(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
```

Rules:
- Validate required params (return 400 if missing).
- Call a `lib/api` function — never `serverFetch` directly in a Route Handler.
- Do not set `Cache-Control` headers manually.

---

## SWR + useMarketSWR

For live market data (indices, tickers, dashboards), always use `useMarketSWR`, not plain `useSWR` with `refreshInterval`. `useMarketSWR` pauses polling when the tab is hidden and resumes immediately on focus.

```typescript
// Live market data
import { useMarketSWR } from '@/lib/hooks/useMarketSWR';
const { data, isLoading } = useMarketSWR<IndicesData>(
  API_CONST.V2_MARKETS_SUMMARY,
  { refreshInterval: 30000 }
);

// Static client data
import useSWR from 'swr';
import { swrFetcher } from '@/lib/api/core';
const { data, isLoading } = useSWR<NewsItem[]>(API_CONST.V2_MARKET_NEWS, swrFetcher);
```

---

## Redux State

Redux is for client-only UI state. API/server data lives in SWR cache or Server Component props — never in Redux.

| Slice | Key State |
|---|---|
| `uiSlice` | theme, isWidget |
| `authSlice` | user session, token, isAuthReady, isSubscriber |
| `stockPageSlice` | active tab, stock data for current stock page |
| `navigationSlice` | mobile menu open/close |
| `paywallSlice` | paywall display state |
| `watchlistSlice` | user watchlist |
| `newsletterSlice` | newsletter subscription state |
| `stockMarketSlice` | live market data snapshot |

Access auth state via the pre-built hooks:

```typescript
import { useIsSubscriber, useIsLoggedIn, useIsAuthReady } from '@/lib/hooks/useAuthStore';
```

---

## SEO + Metadata

All SEO strings live in `PAGE_METADATA`. All pages use the `generatePageMetadata()` helper.

```typescript
export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({
    title: PAGE_METADATA.MARKETS.title,
    description: PAGE_METADATA.MARKETS.description,
    canonical: `${HOST_CONST.HOST_URL}${PATH.MARKET_PAGE}`,
  });
}
```

**OG title, OG description, Twitter title, Twitter description, and appleWebApp title must always exactly equal the page title and description.** The `generatePageMetadata()` helper enforces this — use it, don't hand-roll the Metadata object.

For dynamic pages (stock page, story page) where strings are computed at request time, assign `title` and `description` to variables first, then reuse:

```typescript
const title = `${company} Share Price — NDTV Profit`;
const description = `Track ${company} share price live...`;

return {
  title: { absolute: title },
  description,
  openGraph: { title, description },
  twitter: { title, description },
  appleWebApp: { title },
  alternates: { canonical },
};
```

---

## URL Utilities

### Stock URLs — `toStockSlug`

Never construct `/stocks/` URLs by hand.

```typescript
import { toStockSlug } from '@/lib/utils/stockSlug';
const url = toStockSlug('Infosys', 'INFY');
// Produces: /stocks/infosys-share-price-INFY
```

### Topic / Tag URLs — `toTopicSlug`

Never use inline `toLowerCase().replace()` chains for topic slugs.

```typescript
import { toTopicSlug } from '@/lib/utils/topicSlug';
const url = toTopicSlug('Mergers & Acquisitions');
// Produces: /topic/mergers-acquisitions
```

---

## Highcharts Pattern

Both `highcharts` and `highcharts-react-official` must be imported inside the dynamically-loaded child component, not the parent.

```typescript
// ChartArea.tsx — the dynamic() target
'use client';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

export default function ChartArea({ options }: { options: Highcharts.Options }) {
  return <HighchartsReact highcharts={Highcharts} options={options} />;
}

// ParentComponent/index.tsx
import dynamic from 'next/dynamic';
const ChartArea = dynamic(() => import('./ChartArea'), {
  ssr: false,
  loading: () => <ChartSkeleton />,  // never null
});
```

### IST Timestamp Shifting

API timestamps are UTC milliseconds. Pre-shift by +19800000 ms (5.5 h) so they display as IST in Highcharts UTC mode. Never use Highcharts `time.timezoneOffset`.

```typescript
import { toISTChartPoints, toISTNormalizedPoints, buildISTpriceMap } from '@/lib/utils/graphUtils';
const chartData = toISTChartPoints(apiResponse.lineData);
```

---

## Ad Slot System

### GAM Path Structure

```
/{networkId}/Profit_Eng/{Device}/{PageSection}/{Category}/{AdUnit}
// Example: /1068322/Profit_Eng/Desktop/Listing/markets/Mid_728x90_1
```

### Ad Rules

- **React conditional rendering only** — never CSS show/hide to swap device slots.
- **Always gate on `!isSubscriber`** — ads must never show to paid subscribers.
- **Never render `AdSlot` in a Server Component** — requires `window.googletag`.
- **No ads in `(embed)`, `(beeps)`, or `(promo)`** layouts.
- **GPT script strategy must be `afterInteractive`** — never change it.
- **`adType` must be unique per page and never reset** after Load More.

```typescript
const isSubscriber = useIsSubscriber();
const { isMobile, isDesktop } = useDeviceType();

{isMobile && !isSubscriber && (
  <li className="responsive-ad content-center">
    <AdSlot adUnit="Top_300x250" sizes={[[300, 250], [336, 280]]} adType="adSlot-1" placeholder />
  </li>
)}

{isDesktop && !isSubscriber && (
  <li className="responsive-ad content-center">
    <AdSlot adUnit="Mid_728x90_1" sizes={[[728, 90]]} adType="adSlot-2" placeholder />
  </li>
)}
```

---

## Redirects

- **BSE→NSE redirects** must go in `src/proxy.ts` middleware (301). Never use `permanentRedirect()` — it sends 308, which is wrong for SEO and cannot be undone by the browser.
- Stock search: instrument ID whitelist — only IDs `1` (indices) and `2` (equities) are valid.

---

## URL ↔ State Sync

Filter components must sync in both directions:

```typescript
// URL → state (on mount and when URL changes)
useEffect(() => {
  setState(searchParams.get('filter') ?? 'all');
}, [searchParams.get('filter')]);

// state → URL (on user interaction)
const handleChange = (value: string) => {
  setState(value);
  router.replace(`?filter=${value}`, { scroll: false });
};
```

---

## Security (Snyk)

```bash
# Run after every npm install or package upgrade
snyk test
snyk code test
```

| Severity | Action |
|---|---|
| Critical / High | Blocks install — fix before proceeding |
| Medium / Low | Triage with team before suppressing |
| Confirmed false positive | Add to `.snyk` with explanatory comment |

Additional:
- No hardcoded secrets or API keys in source — use environment variables.
- No `dangerouslySetInnerHTML` without sanitisation.
- Validate all required query params in BFF routes (return 400 if missing).

---

## PR Checklist

| Category | Check |
|---|---|
| **Critical** | No hardcoded strings in components/pages — all in `src/lib/constants/` |
| **Critical** | No hardcoded hostnames — all via `HOST_CONST` |
| **Critical** | No hardcoded routes — all via `PATH` |
| **SEO** | Every page has `alternates.canonical` using `HOST_CONST.HOST_URL + PATH` |
| **SEO** | OG/Twitter/Apple title & description match page title & description exactly |
| **SEO** | SEO strings come from `PAGE_METADATA`, not hardcoded in page file |
| **TypeScript** | `npm run type-check` exits with 0 errors |
| **TypeScript** | No `any` types |
| **Lint** | `npm run lint` passes |
| **Style** | All styles in `.module.scss` using CSS variables |
| **Style** | Breakpoints use `@include mobile` / `@include desktop` mixins only |
| **React** | `'use client'` only where actually needed |
| **React** | No `<Suspense fallback={null}>` — meaningful skeleton provided |
| **Images** | All images use `next/image` with `unoptimized` for CDN images |
| **Links** | All links use `<Link>` from `next/link` — no bare `<a>` tags |
| **Ads** | Ads hidden for subscribers (`!isSubscriber` guard in place) |
| **Ads** | Device slots use React conditional render, not CSS show/hide |
| **Ads** | `adType` sequential, unique, never resets |
| **API** | Client components fetch only from `/api/v2/` BFF routes |
| **API** | Live market data uses `useMarketSWR`, not plain `useSWR` with `refreshInterval` |
| **URLs** | Stock URLs via `toStockSlug()`; topic URLs via `toTopicSlug()` |
| **Charts** | Highcharts uses dynamic import pattern; data via `graphUtils` IST functions |
| **Security** | `snyk test && snyk code test` passed (if packages were installed/changed) |
| **Tests** | `npm run test` passes — no existing tests broken |
| **Code** | No comments that describe WHAT code does — only WHY when non-obvious |
