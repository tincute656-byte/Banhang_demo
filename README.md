# Banhang_demo — Xuan Tin storefront

A responsive Vietnamese streetwear storefront for Xuan Tin, built with Vite and Supabase.

## Preview locally

Install dependencies with `npm ci`, then run `npm run dev`. Without Supabase environment variables the site uses sample products and routes order inquiries to Zalo. With Supabase configured, products, verified phone accounts, customer order history, inventory-aware orders, and the owner dashboard use Postgres/Auth/Storage.

See [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for database setup, phone SMS configuration, Vercel variables, and first-admin access.

## Project structure

- `site/` — storefront HTML, styles, JavaScript, and visual assets
- `supabase/schema.sql` — Postgres tables, RLS, order RPCs, image bucket, and demo seed
- `SUPABASE_SETUP.md` — Vietnamese setup/deployment guide
- `.env.example` — public client environment variable names (no credentials)
- `vite.config.js` — Vercel/Vite build settings
- `.gitignore` — excludes local workflow tools, dependencies, build output, and environment files

The `.10k/` working directory is intentionally excluded from the repository.
