# HostelKart — Campus Commerce for Hostel Students

A full-stack campus-commerce application designed around a specific logistics problem: students living in hostels need a convenient way to discover products, place orders and coordinate delivery without leaving campus.

The product combines a storefront and shopping flow with student accounts, group ordering, vendor operations, delivery slots and feedback.

## Product workflows

### Student shopping
- Browse products by category.
- Search and filter the catalogue.
- View product details, specifications, reviews and related products.
- Maintain a wishlist and shopping cart.
- Complete a guided checkout flow with delivery details, slot selection and order review.
- View order history and order-status progress.

### Group ordering
- A group leader creates an order and receives a six-character join code.
- Other students join using that code.
- Group state is synchronized through Supabase Realtime.
- The leader can lock the group and proceed to checkout.

### Vendor operations
- Vendor dashboard with product and order views.
- Order queue and weekly earnings visualization.
- Role-based access for vendor functionality.

### Campus support
- Complaints, feedback and contact forms.
- FAQ content and star-rating feedback.
- Responsive navigation and loading skeletons.
- Basic PWA manifest.

## Architecture

| Layer | Implementation |
|---|---|
| UI | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui, Radix UI |
| Routing | React Router |
| Data fetching | TanStack Query |
| Forms | React Hook Form, Zod |
| Charts | Recharts |
| Backend services | Supabase |
| Data | PostgreSQL, Supabase Auth, Row Level Security, Realtime |
| Client state | React Context for auth/cart; localStorage wishlist |

The database scripts are in `supabase/schema.sql` and `supabase/seed.sql`. The seed file is intended for development/demo data, not production records.

## Screenshots

No application screenshots are currently committed in this repository. The `public/placeholder.svg` file is a placeholder asset, not a product screenshot. Add real captures of the home, shop, group-order and vendor screens here when available.

## Local setup

### Requirements

- Node.js 18+
- npm
- A Supabase project

```bash
git clone https://github.com/AzmatSiddiqui18/student-shelf-suite.git
cd student-shelf-suite
npm install
```

Configure the Supabase client for your own project. The current project source includes a client configuration file; replace any project-specific values with your own URL and public anon key. Do not put a service-role key in browser code.

Run the schema and seed scripts in the Supabase SQL Editor, in this order:

1. `supabase/schema.sql`
2. `supabase/seed.sql`

Enable the Email provider in Supabase Authentication and review the RLS policies before using non-demo data.

Start the app:

```bash
npm run dev
```

The Vite development server prints the local URL (normally `http://localhost:5173`).

## Key routes

The route set includes the home page, shop, product detail, cart, checkout, order confirmation, order history/detail, profile, login/register, group orders, vendor dashboard, complaints, feedback, contact and about pages.

## Repository map

```text
src/
├── components/       # Product cards, skeletons, route protection, layout
├── contexts/         # Authentication and cart state
├── hooks/            # Wishlist and shared hooks
├── lib/              # Supabase client, types and formatting helpers
├── pages/            # Shopping, checkout, account, vendor and support views
└── App.tsx           # Routing and application providers

supabase/
├── schema.sql        # Tables, relationships, policies and triggers
└── seed.sql          # Development seed data
```

## Demo and production boundaries

- Checkout currently includes mock payment choices; no live payment processor is integrated.
- Use a separate Supabase project for development and production.
- Verify RLS policies and server-side authorization before handling real student, vendor or order data.
- Replace seed content and test accounts before any real deployment.

## What this project demonstrates

A multi-role full-stack product with a real-time collaborative workflow, database-backed catalog and orders, vendor operations, and a defined student-facing user journey.
