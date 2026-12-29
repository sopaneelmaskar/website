import { defineConfig } from 'vite'
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { apps } from './scripts/apps.mjs'
import site from './site.config.mjs'
import { appPage, head, footer, dock, mail, actions, robots, sitemap } from './scripts/render.mjs'

const root = import.meta.dirname
const input = { home: resolve(root, 'index.html'), missing: resolve(root, '404.html') }

// One page per app, written from the data in scripts/apps.mjs.
for (const app of apps) {
  const dir = resolve(root, 'apps', app.slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(resolve(dir, 'index.html'), appPage(app))
  input[app.slug] = resolve(dir, 'index.html')
}

// `npm run deploy` refuses to publish a site with missing settings; other builds only warn.
const fill = (publishing) => ({
  name: 'site-html',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html
      .replace('<!--head-->', () => head({}))
      .replace('<!--footer-->', () => footer(''))
      .replace('<!--mail-->', () => mail())
      .replace('data-mail=""', () => `data-mail="${site.email}"`)
      .replace('<!--dock-->', () => dock())
      .replace(/<!--actions:([\w-]+)-->/g, (_, slug) => actions(apps.find((a) => a.slug === slug), '')),
  },
  buildStart() {
    const tell = (text) => (publishing ? this.error(text) : this.warn(text))
    if (!site.email) tell('CONTACT_EMAIL is not set, so the contact form has no address yet. Fill it in in .env.site.')
    if (!site.url) tell('SITE_URL is not set, so there is no sitemap or share picture yet. Fill it in in .env.site.')
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots() })
    if (site.url) {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() })
    }
  },
})

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [fill(mode === 'publish')],
  build: { rolldownOptions: { input }, target: 'es2022', chunkSizeWarningLimit: 900 },
}))
