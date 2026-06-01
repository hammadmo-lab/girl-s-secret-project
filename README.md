# Girl's Secret Store Manager

Arabic RTL inventory and invoice manager for Girl's Secret. The app tracks products, creates printable invoices, deducts stock automatically, restores stock when invoices are cancelled, and exports/imports JSON backups.

## Run Locally

Prerequisite: Node.js 20 or newer.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the dev server:

   ```bash
   npm run dev
   ```

3. Open the local URL printed by Vite, usually `http://localhost:3000`.

## Data Storage

This is a static browser app. Data is saved in the current browser through `localStorage`, so each user/browser has its own inventory unless they export and import a backup file.

For shared multi-device data, add a hosted database such as Supabase or Firebase before using it as a shared business system.

## Build

```bash
npm run lint
npm run build
```

## Free Hosting

The easiest free hosts for this static app are:

- Vercel: import the project, use build command `npm run build`, output directory `dist`.
- Netlify: import the project, use build command `npm run build`, publish directory `dist`.
- Cloudflare Pages: import the project, use build command `npm run build`, build output directory `dist`.

Vercel is usually the simplest option for a non-technical user to open from a shared link. Because this app stores data in browser `localStorage`, each browser keeps its own data. Use JSON backup/export regularly, or add Supabase/Firebase later if multiple users need shared live inventory.
