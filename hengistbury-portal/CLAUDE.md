# CLAUDE.md — Edit History

## Session: Initial Project Creation

### What was built
Complete investor portal MVP for Hengistbury Investment Partners LLP.

### Files created (in order)

**Project configuration:**
- `package.json` — Astro 5, React 19, Supabase, TipTap, Cloudflare adapter
- `astro.config.mjs` — Hybrid output with React integration and Cloudflare adapter
- `tsconfig.json` — Strict TypeScript with React JSX
- `.env.example` — Supabase credential placeholders
- `.gitignore` — Node modules, dist, .astro, .env
- `src/env.d.ts` — ImportMeta type declarations for Supabase env vars

**Design system & utilities:**
- `src/styles/global.css` — CSS custom properties (navy/gold palette, EB Garamond + DM Sans), reset, button/form/card/message component styles, responsive breakpoints
- `src/lib/supabase.ts` — Supabase client instantiation, TypeScript interfaces for Profile, Letter, Post
- `public/favicon.svg` — Gold "H" on navy background

**Layouts:**
- `src/layouts/BaseLayout.astro` — Public page shell with Google Fonts, Nav, Footer, flex column for sticky footer
- `src/layouts/DashboardLayout.astro` — Sidebar layout with role-based navigation, sign-out button, back-to-public link

**Shared components:**
- `src/components/Nav.astro` — Sticky navy nav with logo, links, "Investor Login" CTA, mobile hamburger menu
- `src/components/Footer.astro` — Three-column footer with firm details, navigation, disclosure links, FCA statement, dynamic copyright year
- `src/components/ContactForm.tsx` — React island contact form with simulated submit

**Public pages:**
- `src/pages/index.astro` — Landing page with hero, info strip, about teaser, CTA section
- `src/pages/about.astro` — Firm bio, investment philosophy, regulation section, sticky firm details card
- `src/pages/contact.astro` — Contact details + ContactForm React island
- `src/pages/disclosures/index.astro` — Hub page linking to all 5 disclosures
- `src/pages/disclosures/pillar-3.astro` — Full Pillar 3 regulatory text
- `src/pages/disclosures/remuneration.astro` — Full remuneration policy text
- `src/pages/disclosures/stewardship-code.astro` — Full stewardship code statement
- `src/pages/disclosures/privacy-notice.astro` — Full privacy notice (UK GDPR compliant)
- `src/pages/disclosures/modern-slavery.astro` — Full modern slavery statement

**Portal components (React islands):**
- `src/components/portal/LoginForm.tsx` — Email/password auth, role-based redirect (admin → /admin, investor → /portal)
- `src/components/portal/DashboardView.tsx` — Latest letter + recent news posts
- `src/components/portal/LettersArchive.tsx` — Chronological list with PDF download
- `src/components/portal/NewsFeed.tsx` — Published posts with HTML content rendering

**Portal pages:**
- `src/pages/portal/login.astro` — Standalone login page (no layout chrome)
- `src/pages/portal/index.astro` — Investor dashboard
- `src/pages/portal/letters.astro` — Letters archive
- `src/pages/portal/news.astro` — News feed

**Admin components (React islands):**
- `src/components/admin/AdminOverview.tsx` — Letter/post counts, quick action buttons
- `src/components/admin/LetterManager.tsx` — PDF upload to Supabase Storage, title/date/description/status form, list with delete
- `src/components/admin/PostEditor.tsx` — TipTap rich text editor with toolbar (bold, italic, H2, H3, list, blockquote), draft/publish workflow, edit/delete existing posts
- `src/components/admin/UserManager.tsx` — Invite by email, user list table with role badges

**Admin pages:**
- `src/pages/admin/index.astro` — Admin overview
- `src/pages/admin/letters.astro` — Letter management
- `src/pages/admin/posts.astro` — Post editor
- `src/pages/admin/users.astro` — User management

**Database:**
- `supabase-setup.sql` — Full schema (profiles, letters, posts), handle_new_user trigger, Row Level Security policies, storage bucket instructions, seed data (1 letter + 1 post), demo user creation instructions

**Documentation:**
- `README.md` — Setup guide, demo walkthrough, project structure, design notes, deployment instructions
- `CLAUDE.md` — This file (edit history)

### Architecture decisions
- **Astro hybrid output** — Public pages are pre-rendered (SSG), portal/admin pages use React islands with `client:load` for interactivity
- **No Tailwind** — All styling uses scoped `<style>` blocks in Astro components and inline style objects in React components, with CSS custom properties for consistency
- **Supabase auth trigger** — `handle_new_user()` automatically creates profile rows with role from user metadata, so admins just need to set the role when creating users in the dashboard
- **TipTap editor** — StarterKit + Placeholder extension for the post editor, with a custom toolbar component
- **Storage** — PDFs uploaded to a `documents` bucket in Supabase Storage with public URLs
