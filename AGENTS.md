<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
## Application rules
- Keep public content in TanStack leaf routes with unique metadata; shared navigation and footer belong in the root layout so every page stays consistent.
- Keep the top up rate, price calculation and contact destinations in the browser-safe PayPal utility (src/lib/paypal.ts) with tests, and read the rate from there in code, so a rate change is one verifiable edit.
- Services offered are top up and the pay-for-me page (/jasa-bayar), whose requests go to the admin by WhatsApp and are not stored. Retired service pages stay as route files that permanently redirect to the home page, so old links and search results do not 404.
- Every article has its own page at /blog/$slug built from src/lib/articles.ts; topic labels for the imported blog articles are matched by position, so change both together. Public article titles come from src/data/article-titles.json keyed by slug, so a rename never changes an address. The sitemap lists INDEXED_PAGES plus every article; robotsMeta in src/lib/metadata.ts adds noindex to any other path.
- Orders, reviews, profiles and roles live in Lovable Cloud. Orders are created and tracked through the create_order and track_order database functions so guests never read the orders table; admin actions rely on has_role policies, never on client checks.
- Admin accounts come from the admin_emails table through the signup trigger; never hard-code credentials.
- Reviews must be real: never seed or generate reviews, and never add AggregateRating markup from invented numbers.
- One auth listener only, in src/components/auth-provider.tsx; signed-in pages live under src/routes/_authenticated/.
- Styling: tokens and component classes in src/styles.css ("ink & lime": flat, one sans typeface, one accent token --gold); new pages use those classes or token-based utilities, not hex colors or inline color styles.
- Treat imported HTML as untrusted content; never copy embedded authentication credentials or execute its scripts, because client-side authorization is unsafe.
- Preserve imported articles as structured content separately from presentation so future design changes do not lose the original material.
- Records from the old external database have not been imported; do not imply they were until an export is loaded and verified.
- Keep editorial articles in a typed bilingual data module with stable slugs and individual leaf routes so both languages remain directly discoverable.
- Use a shared React preferences context for UI translations and themes; initialize browser preferences after hydration and retain browser-local display choices only.
- Public sign-up and header/footer login links are removed per owner request; /auth stays as an unlinked login page for admins only.
- Page motion (Ticker, FloatingCoins, useReveal) lives in src/components/motion.tsx; motion classes (cv-*, tp-*, reveal) live in src/styles.css and must be disabled under prefers-reduced-motion.
- PayPal imagery is a decorative service illustration, not the site's brand; preserve the DC favicon. The home page stays simple: no moving background, ticker or illustration scene there.
- Keep the three service tutorials in the shared ServiceTutorials component, shown on /tutorial (the home page only links to it); animate only decorative artwork, with local pause and reduced-motion support.
- Google sign-in calls lovable.auth.signInWithOAuth from src/integrations/lovable, never supabase.auth.signInWithOAuth, which fails with "missing OAuth secret" on Lovable Cloud.
