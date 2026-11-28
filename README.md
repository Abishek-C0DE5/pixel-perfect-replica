# Dovan — Fresh Groceries Storefront & Dashboards (Next.js)

Dovan is a Next.js App Router storefront and multi-role operations demo (Customer, Admin, Seller, and Delivery Partner) ready for zero-config deployment on Vercel.

## Tech Stack

- **Framework**: Next.js (App Router, React 19, TypeScript)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`) + shadcn/ui + Lucide icons
- **State**: Browser-safe `DemoProvider` backed by `localStorage`
- **Deployment**: Vercel (`vercel.json` preconfigured for `nextjs`)

## Local Development

```sh
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Verification & Production Build

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npm run start
```

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket and import it in [Vercel](https://vercel.com/new) (Vercel automatically detects Next.js via `vercel.json`), **or**
2. Deploy from the CLI:
   ```sh
   npx vercel
   ```
