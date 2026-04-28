# 🛒 HostelKart

> **Your campus store, delivered to your hostel door.**
> A full-stack e-commerce platform built for hostel students — featuring solo & group ordering, slot-based delivery, vendor dashboards, complaints, and feedback.

[![Live Demo](https://img.shields.io/badge/demo-coming_soon-D4A847?style=flat-square)]() &nbsp;
[![Stack](https://img.shields.io/badge/stack-React_18_·_TS_·_Vite_·_Tailwind_·_Supabase-1B2F5E?style=flat-square)]()

---

## 📸 Screenshots

> _Add screenshots of `/`, `/shop`, `/cart`, `/group-orders`, `/vendor` here._

---

## ✨ Features

- 🏠 **Marketing homepage** with hero, categories strip, featured products, flash deals & countdown, vendor spotlight, testimonials.
- 🛍️ **Shop** with sidebar filters (category, price, rating, discount, vendor, in-stock), sort bar, active-filter chips, mobile drawer.
- 📦 **Product detail**: gallery, tabs (description / specs / reviews), similar products, "customers also bought".
- 🛒 **Cart + Checkout**: 4-step flow (delivery → slot → payment → review) with mock UPI QR, mock card, COD.
- 👥 **Group Orders**: leader creates with 6-char join code, members join via code, **live updates via Supabase Realtime**, leader can lock & checkout.
- 👤 **Auth & Profile**: email/password (Supabase), auto-profile creation on signup, editable profile, order history with status tracker.
- 📊 **Vendor Dashboard** (`role=vendor`): stats, product list, order queue, weekly earnings chart (Recharts).
- 📢 **Complaints / Feedback / Contact**: inserts into Supabase tables with FAQ accordion and 1–5★ widget.
- ℹ️ **About** page with mission, "How it works", team, stats.
- 🔍 Real-time product search (Supabase `ilike`)
- 💚 Wishlist (localStorage)
- 🦴 Loading skeletons everywhere (no spinners)
- 📱 Fully responsive, sticky navbar, cart badge, mobile menu
- 📲 Basic PWA manifest

---

## 🧰 Tech Stack

| Layer        | Tools                                                                    |
|--------------|--------------------------------------------------------------------------|
| Frontend     | **React 18**, **TypeScript**, **Vite 5**, **Tailwind CSS v3**            |
| UI Kit       | **shadcn/ui** (Radix), **lucide-react**                                  |
| State / Data | **@tanstack/react-query**, React Context (Auth, Cart)                    |
| Forms        | **react-hook-form** + **zod**                                            |
| Routing      | **react-router-dom v6**                                                  |
| Charts       | **Recharts**                                                             |
| Backend      | **Supabase** — Postgres, Auth, RLS, Realtime, Edge Functions             |

---

## 🎨 Design System

Strict palette — defined as HSL semantic tokens in `src/index.css`:

| Token              | Hex        | Use                                |
|--------------------|------------|------------------------------------|
| `--background`     | `#F5F5F0`  | Off-white surfaces                 |
| `--primary`        | `#1B2F5E`  | Navy brand color                   |
| `--primary-dark`   | `#0A1628`  | Navbar/footer dark navy            |
| `--gold`           | `#D4A847`  | CTA + badges only                  |
| `--foreground`     | `#1A1A2E`  | Text on light                      |

Fonts: **Poppins** (display) + **Inter** (body).

---

## ✅ Prerequisites

- **Node.js 18+** and **npm**
- **Git**
- A **Supabase account** with access to project `kniahmmqknftnboqener`

---

## 🚀 Local Setup

```bash
# 1. Clone
git clone <your-fork-url> hostelkart
cd hostelkart

# 2. Install
npm install
```

### 3. Verify the Supabase client

Open `src/lib/supabase.ts` — the URL and anon key are **already hardcoded** as required:

```ts
export const supabase = createClient(
  "https://kniahmmqknftnboqener.supabase.co",
  "<anon-key>"
);
```

> No `.env` file is needed. The credentials are intentionally hardcoded for this project.

### 4. Provision the database

Open the SQL editor:
👉 https://supabase.com/dashboard/project/kniahmmqknftnboqener/sql

Run, in order:

1. Paste & run **`supabase/schema.sql`** — creates all enums, tables, RLS policies, triggers, and the `handle_new_user()` profile trigger.
2. Paste & run **`supabase/seed.sql`** — inserts 6 categories, 10 vendors, 32 products, reviews, slots, and 10 mock orders.

### 5. Enable Email Auth

In Supabase Dashboard → **Authentication → Providers**:
- Enable **Email** provider.
- (Optional, recommended) Disable "Confirm email" for faster local testing.

### 6. Run

```bash
npm run dev
# → http://localhost:5173
```

---

## 🔐 Environment Variables

Even though they're hardcoded, here's the reference table:

| Var                       | Example                                            | Notes              |
|---------------------------|----------------------------------------------------|--------------------|
| `VITE_SUPABASE_URL`       | `https://kniahmmqknftnboqener.supabase.co`         | Hardcoded in client|
| `VITE_SUPABASE_ANON_KEY`  | `eyJhbGciOi...`                                    | Hardcoded in client|

---

## 🗂️ Folder Structure

```
hostelkart/
├── public/
│   └── manifest.webmanifest    # Basic PWA manifest
├── supabase/
│   ├── schema.sql              # Tables + enums + RLS + triggers
│   └── seed.sql                # Mock data
├── src/
│   ├── components/
│   │   ├── layout/             # Navbar, Footer, AppLayout
│   │   ├── ui/                 # shadcn primitives
│   │   ├── ProductCard.tsx
│   │   ├── ProductSkeleton.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── StarRating.tsx
│   ├── contexts/
│   │   ├── AuthContext.tsx     # Supabase auth + profile
│   │   └── CartContext.tsx     # Server-side cart in cart_items table
│   ├── hooks/
│   │   └── useWishlist.ts      # localStorage wishlist
│   ├── lib/
│   │   ├── supabase.ts         # Hardcoded Supabase client
│   │   ├── types.ts            # DB types
│   │   └── format.ts           # INR formatter, discount helper, join-code gen
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Shop.tsx
│   │   ├── ProductDetail.tsx
│   │   ├── Cart.tsx
│   │   ├── Checkout.tsx
│   │   ├── OrderConfirmation.tsx
│   │   ├── Orders.tsx
│   │   ├── OrderDetail.tsx
│   │   ├── Profile.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── GroupOrders.tsx
│   │   ├── Vendor.tsx
│   │   ├── Complaints.tsx
│   │   ├── Feedback.tsx
│   │   ├── Contact.tsx
│   │   ├── About.tsx
│   │   └── NotFound.tsx
│   ├── App.tsx                 # Router + providers
│   ├── main.tsx
│   └── index.css               # Design tokens
├── tailwind.config.ts
├── vite.config.ts
└── package.json
```

---

## 🧪 Verifying Data in Supabase

Open the **Table Editor** at:
https://supabase.com/dashboard/project/kniahmmqknftnboqener/editor

You should see populated rows in `categories`, `vendors`, `products`, `product_reviews`, `delivery_slots`, `orders`, `order_items`, etc.

**Tip**: To make any signed-up user a `vendor`, run in the SQL editor:
```sql
update public.profiles
set role = 'vendor'
where email = 'you@example.com';

-- Then link them to an existing vendor row:
update public.vendors
set user_id = (select id from public.profiles where email = 'you@example.com')
where shop_name = 'Campus Stationers';
```

---

## ⚡ Edge Functions

This project uses direct Supabase client calls for all features. The `/supabase/functions/` folder is reserved for any Deno-based Supabase Edge Functions you wish to add (deploy via `supabase functions deploy <name>`).

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/my-thing`
3. Commit: `git commit -m "feat: add my thing"`
4. Push & open a PR

---

## 📜 License

MIT © HostelKart team

---

## 🙏 Acknowledgements

- **Prof. Yuvraj Nikam** — for guidance & mentorship
- **MIT Art Design & Technology University, Pune** — for the campus & community
- **Supabase** — for an incredible BaaS
- **shadcn/ui**, **Tailwind**, **Lucide**, **Unsplash** — for making this beautiful
