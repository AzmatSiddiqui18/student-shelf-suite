<div align="center">

<img src="./assets/student-shelf-suite-banner.svg" alt="HostelKart · Student Shelf Suite project banner" width="100%"/>

</div>

<div align="center">

# HostelKart · Student Shelf Suite

**Campus commerce with collaborative group ordering and vendor workflows.**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/) [![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vite.dev/) [![Supabase](https://img.shields.io/badge/Supabase-Realtime-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)

<img src="https://skillicons.dev/icons?i=react,ts,vite,tailwind,supabase,postgres" alt="React, TypeScript, Vite, Tailwind CSS, Supabase and PostgreSQL" />

</div>

## Product workflows

- **Student shop:** catalogue, search, product details, wishlist, cart and checkout.
- **Group orders:** six-character invite code, shared cart state and Supabase Realtime updates.
- **Vendor dashboard:** product management, order queue and earnings view.
- **Account & support:** order history, complaints, FAQs and feedback.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · React Router · TanStack Query · Supabase PostgreSQL · Auth · Realtime

## Local preview

![HostelKart About page](./screenshots/about.png)

The static About route renders without credentials. The shop and account flows require the configured Supabase project and its schema.

## Run locally

**Requirements:** Node.js 18+, npm, Supabase project.

~~~bash
git clone https://github.com/AzmatSiddiqui18/student-shelf-suite.git
cd student-shelf-suite
npm install
~~~

In Supabase SQL Editor, run these files in order:

1. **supabase/schema.sql**
2. **supabase/seed.sql**

Configure the Supabase URL and public anon/publishable key in the client configuration, then:

~~~bash
npm run dev
npm run build
npm run lint
npm test
~~~

Open http://localhost:5173.

## Project layout

~~~text
src/
├── components/       # Product UI, layout and route protection
├── contexts/         # Authentication and cart state
├── hooks/            # Wishlist and shared hooks
├── lib/              # Supabase client and types
└── pages/            # Shop, checkout, group orders, vendor and support
supabase/
├── schema.sql
└── seed.sql
~~~

## Deploy

The Vite client is suitable for Vercel. Connect the correct Supabase project and apply the schema/seed scripts before deployment.

**Production checklist:** verify Row Level Security, role checks, test accounts and checkout behaviour. Payment options are mock flows, not a live payment integration.
