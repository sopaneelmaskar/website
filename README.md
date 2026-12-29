# Website

The website for the seven apps on the App Store. Plain HTML, CSS and JavaScript, built with Vite.

- `npm install`, then `npm run dev` to work on it, `npm run build` to make `dist/`.
- Words, links and features for each app: `scripts/apps.mjs`. The page for each app is made from that file.
- The seven demos: `src/toys/`. The tile field at the top: `src/hero.js`.
- `play/` holds web builds of SnakeGrows and Wickloop. Replace them when the games change.
- Site address and contact email: `.env.site` on this computer (copy `.env.site.example`), and the repository variables `SITE_URL` and `CONTACT_EMAIL` on GitHub (Settings > Secrets and variables > Actions > Variables). Without an email the contact section is left out.
- Pushing to `main` publishes the site on GitHub Pages (`.github/workflows/publish.yml`).

## Domain records

`sopaneeltech.com` is registered at Hostinger. Its DNS records for this site:

| Type  | Name  | Value |
|-------|-------|-------|
| A     | `@`   | `185.199.108.153` |
| A     | `@`   | `185.199.109.153` |
| A     | `@`   | `185.199.110.153` |
| A     | `@`   | `185.199.111.153` |
| CNAME | `www` | `sopaneelmaskar.github.io` |
