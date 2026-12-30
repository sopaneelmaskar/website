import { apps } from './apps.mjs'
import site from '../site.config.mjs'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

export const head = ({ up = '', path = '/', title = 'Sopaneel Maskar: iPhone apps you can try right here', desc = 'Seven free iPhone apps, each with a working piece you can use on the page.', app } = {}) => {
  const ld = app
    ? { '@context': 'https://schema.org', '@type': app.play ? ['VideoGame', 'MobileApplication'] : 'MobileApplication', name: app.full, description: app.line, operatingSystem: app.os, applicationCategory: app.category, installUrl: app.store, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, author: { '@type': 'Person', name: site.name } }
    : { '@context': 'https://schema.org', '@type': 'Person', name: site.name, jobTitle: 'App developer', sameAs: [site.store] }
  return [
    ...['anybody', 'onest'].map((f) => `<link rel="preload" href="/src/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin />`),
    `<link rel="icon" href="${up}favicon.svg" type="image/svg+xml" />`,
    `<link rel="apple-touch-icon" href="${up}apple-touch-icon.png" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    site.url && `<link rel="canonical" href="${site.url}${path}" />`,
    site.url && `<meta property="og:url" content="${site.url}${path}" />`,
    site.url && `<meta property="og:image" content="${site.url}/og.jpg" />`,
    `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
  ].filter(Boolean).join('\n  ')
}

export const actions = (a, up) => `<p class="actions"><a class="btn" href="${a.store}">Get it on the App Store</a>${
  a.slug === 'wickloop' ? '<button class="btn quiet" type="button" data-play="wickloop">Play it here</button>' : ''
}<a class="more" href="${up}apps/${a.slug}/">More about it</a></p>`

export const dock = () => apps.map((a) => `<a href="#${a.slug}" data-app="${a.slug}"><img src="/icons/${a.slug}-180.webp" alt="${a.name}" width="180" height="180" /></a>`).join('')

// Without a contact email there is no contact section, and its links lead to the App Store instead.
export const cta = (up) => site.email
  ? `<a class="top-cta" href="${up}#contact">Work with me</a>`
  : `<a class="top-cta" href="${site.store}">App Store</a>`

export const mail = () => site.email
  ? `<p class="mail"><a href="mailto:${site.email}">${site.email}</a><button type="button" class="copy-mail">Copy</button></p>`
  : ''

export const footer = (up) => `<footer class="foot">
    <p>Made by ${site.name}</p>
    <ul>${apps.map((a) => `<li><a href="${up}apps/${a.slug}/">${a.name}</a></li>`).join('')}</ul>
    <ul><li><a href="${site.store}">App Store page</a></li><li><a href="https://sopaneelmaskar.github.io/privacy-policy/">Privacy policies</a></li>${site.email ? `<li><a href="${up || './'}#contact">Contact</a></li>` : ''}</ul>
  </footer>`

export const toTop = '<a class="to-top" href="#top" aria-label="Back to top" title="Back to top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.5V5M5.5 11.5 12 5l6.5 6.5"/></svg></a>'

// The app pages have no other script, so theirs is written into the page. The home page's is in main.js.
const toTopScript = `<script>{
    const link = document.querySelector('.to-top'), show = () => link.classList.toggle('on', scrollY > 8)
    addEventListener('scroll', show, { passive: true }); show()
    link.addEventListener('click', (e) => {
      e.preventDefault()
      scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      document.querySelector('.brand').focus({ preventScroll: true })
    })
  }</script>`

export const appPage = (a) => {
  const up = '../../'
  const next = apps[(apps.indexOf(a) + 1) % apps.length]
  const title = `${a.full} for iPhone, by ${site.name}`
  const tall = a.slug === 'shivbaa-learning' ? 1138 : 1391
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(a.line + ' ' + a.intro)}" />
  <meta name="theme-color" content="${a.bg}" />
  ${head({ up, path: `/apps/${a.slug}/`, title, desc: a.line, app: a })}
  <link rel="stylesheet" href="/src/styles.css" />
</head>
<body class="detail" style="--bg:${a.bg};--ink:${a.ink};--accent:${a.accent};--on-accent:${a.onAccent}">
  <header class="top"><a class="brand" href="${up}">Sopaneel Maskar</a>${cta(up)}</header>
  <main>
    <section class="d-hero">
      <img class="d-icon" src="/icons/${a.slug}.webp" alt="" width="512" height="512" />
      <div>
        <h1>${a.name}</h1>
        <p class="lead">${a.line}</p>
        <p>${a.intro}</p>
        <p class="actions"><a class="btn" href="${a.store}">Get it on the App Store</a><a class="more" href="${up}#${a.slug}">Try it on this site</a></p>
      </div>
    </section>
    ${a.shots ? `<section class="d-shots${a.wide ? ' wide' : ''}" aria-label="Screenshots" tabindex="0">${Array.from({ length: a.shots }, (_, i) => `<img src="/shots/${a.slug}/${i + 1}.webp" alt="${a.name} screenshot ${i + 1}" loading="lazy" width="${a.wide ? 1200 : 640}" height="${a.wide ? 552 : tall}" />`).join('')}</section>` : ''}
    <section class="d-feats">${a.features.map(([h, items]) => `<div><h2>${h}</h2><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</section>
    <section class="d-know"><h2>Good to know</h2><ul>${a.know.map((k) => `<li>${k}</li>`).join('')}</ul><p><a href="${a.privacy}">Privacy policy</a>${site.email ? ` <a href="${up}#contact">Get help</a>` : ''}</p></section>
    <a class="d-next" href="${up}apps/${next.slug}/"><img src="/icons/${next.slug}-180.webp" alt="" width="180" height="180" /><span>Next: ${next.name}</span></a>
  </main>
  ${footer(up)}
  ${toTop}
  ${toTopScript}
</body>
</html>
`
}

export const robots = () => `User-agent: *\nAllow: /\nDisallow: /play/\n${site.url ? `Sitemap: ${site.url}/sitemap.xml\n` : ''}`
export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', ...apps.map((a) => `/apps/${a.slug}/`)].map((p) => `<url><loc>${site.url}${p}</loc></url>`).join('')}</urlset>\n`
