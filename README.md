# Website

The website for the seven apps on the App Store. Plain HTML, CSS and JavaScript, built with Vite.

- `npm install`, then `npm run dev` to work on it, `npm run build` to make `dist/`.
- Words, links and features for each app: `scripts/apps.mjs`. The page for each app is made from that file.
- The seven demos: `src/toys/`. The tile field at the top: `src/hero.js`.
- `play/` holds web builds of SnakeGrows and Wickloop. Replace them when the games change.
- Site address and contact email: `.env.site`, which stays on this computer (copy `.env.site.example` on a new one).
- `npm run deploy` builds the site and publishes it on Cloudflare. Sign in once with `npx wrangler login`.

## Domain

`sopaneeltech.com` is registered at Hostinger. To connect it:

1. In Cloudflare, choose Domains > Onboard a domain, enter `sopaneeltech.com` and pick the Free plan.
2. Cloudflare shows two nameservers. At Hostinger, open the domain, choose DNS / Nameservers and replace the two `dns-parking.com` names with them.
3. When Cloudflare shows the domain as active, turn on `routes` in `wrangler.jsonc` and run `npm run deploy`. Cloudflare then makes the records and the certificate.
