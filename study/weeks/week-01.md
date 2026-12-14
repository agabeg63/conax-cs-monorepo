# Week 1: Frontend Refresher (Next.js Pages Router & React 18)

> Phase 1: Core Stack Refresher (Weeks 1–3). See [the roadmap](../roadmap-12-week-plan.md).

## Goal
Explain, without notes, how a nepla page goes from URL to rendered screen: routing, server-side data, client-side data, client state and code splitting. Back it with real performance numbers (Core Web Vitals) you measured yourself.

## What to learn
- ✅ **Pages Router routing:** static vs dynamic routes, catch-all `[...slug]`, `[token]`-style params, how `router.query` behaves on first render, `getLayout` per page.
- ✅ **Server-side data:** `getServerSideProps` (when it runs, what `context` contains, redirects / `notFound`, cookies on the server), vs client fetching. Why nepla uses SSR on SEO pages.
- ✅ **API routes:** what `src/pages/api` runs on, and when an API route makes sense next to a separate NestJS backend.
- ✅ **SWR:** keys, dedupe, revalidate-on-focus, `mutate`, conditional fetching (`null` key), error/loading states.
- ✅ **Zustand:** store creation, selectors and why they prevent re-renders, when to use a store vs SWR cache vs local state.
- ✅ **`next/dynamic`:** code splitting, `ssr: false`, loading fallbacks, effect on bundle size.
- ✅ **React 18 rendering:** re-render causes, `useMemo` / `useCallback` / `React.memo` and when they actually help, automatic batching, StrictMode double effects.
- ✅ **Strict TypeScript:** typing `GetServerSideProps<Props, Params>`, `router.query` narrowing (`string | string[] | undefined`), typed Zustand stores, typed SWR responses.
- ✅ **Core Web Vitals:** LCP, CLS, INP — what each measures, what causes bad scores, how to read DevTools Performance / Lighthouse.

## What to do
- [x] Pick one catch-all route (`src/pages/wiki/[...slug].tsx` or `src/pages/law/[...slug].tsx`) and trace it end to end: route file → layout → PC/mobile page component → data fetching → render.
- [x] Trace one `getServerSideProps` page (`src/pages/index.tsx`, `src/pages/ns/[hashcode].tsx`): what runs on the server, what's passed as props, what's refetched on the client.
- [x] Read the API routes in `src/pages/api` (`law-file.ts` and its test) and explain why it exists instead of a backend endpoint.
- [x] Find 2–3 `useSWR` usages (22 files use it) and compare their keys, options and error handling.
- [x] Read the Zustand stores (`shared/lib/useCategoryStore.ts`, `useUnifiedSearch.ts`, `shared/context/ElectionStore.ts`) and note how components select from them.
- [x] Trace the Recharts screens (`root-app/pc/components/wiki/content/ElectionStatistics.tsx` and its mobile twin): where the data comes from, how it's shaped for the chart.
- [x] Find the 5 `next/dynamic` usages and explain why each one is split out.
- [x] Measure LCP, CLS and INP on 3 key pages (home, a wiki page, a law page) with Lighthouse and the DevTools Performance panel. Record numbers, and find the cause of any layout shift.
- [x] Run `npm run analyze` and identify the 3 largest chunks / dependencies.
- [x] AI audit: have Claude Code or Cursor generate a small change, then review it yourself for implicit `any`, missing error handling and unhandled promises. Note what you caught.

## Done when
- You can whiteboard the request flow of a nepla SSR page and a client-fetched page, and say when you'd choose each.
- You have a table of measured CWV numbers + bundle findings (resume material for Week 7).
- You can answer: "SWR vs Zustand vs local state — when?", "Why can `router.query` be empty?", "What causes CLS?"

## Interview notes
