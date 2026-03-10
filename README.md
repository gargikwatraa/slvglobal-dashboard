# SLV Global — Mirror Studio PWA

A Progressive Web App (PWA) for building premium bathroom mirror catalogues.

## Tech Stack
- React 18 + Vite
- Supabase (database + auth)
- jsPDF (PDF export)
- vite-plugin-pwa (PWA / offline support)
- Groq AI (description generation)

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Environment variables
Copy `.env.example` to `.env` and fill in your keys:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key
```

### 3. Supabase database tables

**products table:**
```sql
create table products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  category text,
  size text,
  price text,
  description text,
  tags text[],
  image text,
  frameFinish text,
  stock text default 'In Stock',
  sku text,
  features text,
  material text,
  sort_order int default 0,
  created_at timestamptz default now()
);
```

**settings table:**
```sql
create table settings (
  key text primary key,
  value jsonb
);
```

### 4. Run dev server
```bash
npm run dev
```

### 5. Build for production
```bash
npm run build
```

### 6. Deploy
Deploy the `dist/` folder to Vercel, Netlify, or any static host.
The API route (`/api/generate.js`) requires a serverless environment (Vercel recommended).

## PWA Features
- Installable on iOS, Android, and desktop
- Offline caching of app shell
- Mobile-optimised dark UI matching SLV brand guidelines
- Bottom navigation for app-like experience
- Safe area inset support for notched devices

## Screens
1. **Dashboard** — Stats, existing catalogues overview
2. **Catalogues** — Product list with search and category filter
3. **Inventory** — Full product management with edit/delete
4. **Edit Mirror** — Add/edit product with AI description generation
5. **Preview & Export** — PDF export with 4 template options
6. **Settings** — Brand identity (name, tagline, logo)
