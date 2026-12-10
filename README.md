# FarmLink frontend (Next.js + TypeScript + Tailwind)
1. `npm install`
2. `copy .env.local.example .env.local` (Windows) and set the Laravel API URL
3. `npm run dev` then open http://localhost:3000
Demo dashboards: /farmer /retailer /admin (browser demo data). Log in with a real account to switch to "Live data" (Laravel API).
Photos come from Unsplash URLs in lib/mock.ts. Replace them with your own files from public/images.

Live data needs the FarmLink API (farmlink-backend.zip). Chat, surplus and the farm map are still browser demos.

In live mode chat, surplus, the farm map and buying preferences now use the API too.

Profile, chat (WebSocket when Reverb is set up) and bank details now use the API in live mode. Online hosting steps: see DEPLOY.md in the backend zip.
