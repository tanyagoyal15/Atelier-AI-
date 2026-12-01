# atelier-ai

AI features for luxury fashion commerce. Live: https://atelier-ai-tanya.vercel.app

Stack: Next.js App Router, TypeScript, Tailwind, Gemini API (raw fetch, free tier),
Zod. Supabase pgvector + Shopify Storefront/Admin GraphQL coming next.
Vercel AI SDK only from the tool-calling stylist onwards.

Rules:

- /api/chat/route.ts and components/chat/\* are hand-written interview pieces. Don't refactor them.
- All AI calls go through src/lib/ai/\*. Keys are server-only (import 'server-only').
- Every model output is validated with a Zod schema. Never trust raw JSON.
- Counts, prices and ratings are computed in code, never by the model.
- Pages read products only via src/lib/catalog.ts.
- No client JS for AI output unless the feature is interactive; lazy-load any AI widget.
- No new dependencies without asking.
