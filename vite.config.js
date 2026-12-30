import { defineConfig } from 'vite'
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { apps } from './scripts/apps.mjs'
import site from './site.config.mjs'
import { appPage, head, footer, dock, mail, cta, actions, toTop, robots, sitemap } from './scripts/render.mjs'

const root = import.meta.dirname
const input = { home: resolve(root, 'index.html'), missing: resolve(root, '404.html') }

// One page per app, written from the data in scripts/apps.mjs.
for (const app of apps) {
  const dir = resolve(root, 'apps', app.slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(resolve(dir, 'index.html'), appPage(app))
  input[app.slug] = resolve(dir, 'index.html')
}

const fill = {
  name: 'site-html',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html
      .replace('<!--head-->', () => head({}))
      .replace('<!--footer-->', () => footer(''))
      .replace(site.email ? /<!--\/?contact-->/g : /<!--contact-->[\s\S]*<!--\/contact-->/, '')
      .replace('<!--cta-->', () => cta(''))
      .replace('<!--mail-->', () => mail())
      .replace('data-mail=""', () => `data-mail="${site.email}"`)
      .replace('<!--dock-->', () => dock())
      .replace('<!--to-top-->', () => toTop)
      .replace(/<!--actions:([\w-]+)-->/g, (_, slug) => actions(apps.find((a) => a.slug === slug), '')),
  },
  buildStart() {
    if (!site.email) this.warn('CONTACT_EMAIL is not set, so the site is built without its contact section.')
    if (!site.url) this.warn('SITE_URL is not set, so there is no sitemap or share picture.')
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots() })
    if (site.url) {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() })
    }
  },
}

// Fewer trips before anything shows: the styles travel inside each page, and the home page asks for its 3D scene at once.
const fast = {
  name: 'site-fast',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle, path }) {
      if (!bundle) return html
      const out = html.replace(/<link rel="stylesheet"[^>]*href="([^"]*?)(assets\/[^"]+\.css)"[^>]*>/, (_, up, file) =>
        `<style>${String(bundle[file].source).trim().replaceAll('url(./', `url(${up}assets/`)}</style>`)
      if (path !== '/index.html') return out
      const hero = Object.values(bundle).find((c) => c.type === 'chunk' && c.name === 'hero')
      const files = [hero.fileName, ...hero.imports.filter((f) => !html.includes(f))]
      return out.replace('</head>', () => `${files.map((f) => `  <link rel="modulepreload" crossorigin href="./${f}" fetchpriority="low">\n`).join('')}</head>`)
    },
  },
}

export default defineConfig({
  base: './',
  plugins: [fill, fast],
  build: { rolldownOptions: { input }, target: 'es2022', chunkSizeWarningLimit: 900 },
})
