# Laundry Guy: client

The public website, built with Next.js.

```bash
npm install
npm run dev
```

## Before launch

1. Replace the invented details in `src/lib/business.ts` with the real ones: address, phone, hours, areas, prices, delivery fee and turnaround.
2. Check the service promises in `src/app/about/page.tsx`.
3. Set `isPlaceholder` to `false`. Until then the site shows a preview notice and asks search engines not to index it.

## Deploying to Vercel

Set the project's root directory to `client`. Once you have a custom domain, set `NEXT_PUBLIC_SITE_URL` to it, including `https://`.

Bookings open WhatsApp with the message filled in, so no server is needed.
