# Hengistbury Investment Partners — Investor Portal

An investor portal MVP for **Hengistbury Investment Partners LLP**, a London-based hedge fund. Built with Astro 5, React 19, Supabase, and TipTap, deployed to Cloudflare Pages.

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Astro 5 (hybrid SSR/SSG) |
| Islands | React 19 (interactive components only) |
| Auth & DB | Supabase (Auth, PostgreSQL, Storage) |
| Rich Text | TipTap |
| Deployment | Cloudflare Pages |
| Styling | Scoped CSS with CSS custom properties (no Tailwind) |

## Getting Started

### 1. Clone & install

```bash
cd hengistbury-portal
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Copy your **Project URL** and **anon public key** from Settings > API.

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:

```
PUBLIC_SUPABASE_URL=https://your-project.supabase.co
PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run the database setup

1. Open the Supabase Dashboard > SQL Editor.
2. Paste the contents of `supabase-setup.sql` and run it.
3. Go to Storage > New Bucket > Create a bucket called `documents` with public access enabled.
4. Uncomment and run the storage policies at the bottom of the SQL file.

### 5. Create demo users

In the Supabase Dashboard > Authentication > Users > **Add user**:

| Account | Email | User Metadata |
|---------|-------|--------------|
| Admin | `admin@hengistburypartners.com` | `{ "full_name": "Admin User", "role": "admin" }` |
| Investor | `investor@example.com` | `{ "full_name": "Sample Investor", "role": "investor" }` |

The `handle_new_user()` trigger will automatically create profile rows with the correct roles.

### 6. Run locally

```bash
npm run dev
```

Open [http://localhost:4321](http://localhost:4321).

## Demo Walkthrough

### Public Site

1. **Landing page** (`/`) — Hero with "Alternative Investment Management" headline, info strip (FCA Regulated, Mayfair London, Investor Access), and contact CTA.
2. **About page** (`/about`) — Firm bio, history, investment philosophy, and a firm details card with address, phone, email, and partnership number.
3. **Disclosures hub** (`/disclosures`) — Links to all five regulatory disclosure pages.
4. **Individual disclosures** — Full regulatory text for Pillar 3, Remuneration, Stewardship Code, Privacy Notice, and Modern Slavery.
5. **Contact page** (`/contact`) — Firm contact details and a contact form.

### Investor Portal

1. Go to `/portal/login` and sign in with the **investor** account.
2. **Dashboard** (`/portal`) — Shows the latest quarterly letter and recent news posts.
3. **Letters** (`/portal/letters`) — Chronological archive of published letters with PDF download buttons.
4. **News** (`/portal/news`) — Feed of published news posts with full rich-text content.

### Admin Dashboard

1. Go to `/portal/login` and sign in with the **admin** account (auto-redirects to `/admin`).
2. **Overview** (`/admin`) — Counts of letters and posts with quick action buttons.
3. **Manage Letters** (`/admin/letters`) — Upload a PDF, set title/date/description, publish. View and delete existing letters.
4. **Manage Posts** (`/admin/posts`) — TipTap rich text editor with bold, italic, headings, lists, and blockquotes. Draft/publish workflow. Edit and delete existing posts.
5. **Users** (`/admin/users`) — List of current users with roles. Invite new investors by email.

## Project Structure

```
hengistbury-portal/
├── public/favicon.svg
├── src/
│   ├── styles/global.css          # Design tokens & base styles
│   ├── lib/supabase.ts            # Supabase client & TypeScript types
│   ├── layouts/
│   │   ├── BaseLayout.astro       # Public pages (nav + footer)
│   │   └── DashboardLayout.astro  # Portal/admin (sidebar nav)
│   ├── components/
│   │   ├── Nav.astro              # Sticky navigation
│   │   ├── Footer.astro           # Site footer
│   │   ├── ContactForm.tsx        # Contact form (React island)
│   │   ├── portal/
│   │   │   ├── LoginForm.tsx      # Login form
│   │   │   ├── DashboardView.tsx  # Investor dashboard
│   │   │   ├── LettersArchive.tsx # Letters list
│   │   │   └── NewsFeed.tsx       # News feed
│   │   └── admin/
│   │       ├── AdminOverview.tsx   # Admin stats + quick actions
│   │       ├── LetterManager.tsx   # Upload & manage letters
│   │       ├── PostEditor.tsx      # TipTap rich text editor
│   │       └── UserManager.tsx     # User list & invite
│   └── pages/
│       ├── index.astro            # Landing page
│       ├── about.astro            # About the firm
│       ├── contact.astro          # Contact page
│       ├── disclosures/           # 5 regulatory disclosure pages
│       ├── portal/                # Investor portal pages
│       └── admin/                 # Admin dashboard pages
├── supabase-setup.sql             # Database schema, RLS, seed data
├── astro.config.mjs               # Astro + React + Cloudflare
├── package.json
├── tsconfig.json
├── .env.example
└── .gitignore
```

## Design

- **Palette:** Navy (`#0f1d2f`) and gold (`#c9a84c`)
- **Typography:** EB Garamond (headings), DM Sans (body)
- **Aesthetic:** Clean, institutional, responsive
- **Approach:** Scoped CSS with CSS custom properties — no Tailwind

## Deployment to Cloudflare Pages

1. Push to GitHub.
2. In the Cloudflare dashboard, create a new Pages project linked to your repository.
3. Build settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add environment variables: `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY`.
