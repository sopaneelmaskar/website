import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Your own settings live in `.env.site` next to this file (see `.env.site.example`):
//   SITE_URL       the address of the site, such as https://example.com
//   CONTACT_EMAIL  the address that "Work with me" writes to
const file = resolve(import.meta.dirname, '.env.site')
const saved = existsSync(file)
  ? Object.fromEntries(readFileSync(file, 'utf8').split('\n').filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]))
  : {}
const get = (key) => process.env[key] ?? saved[key] ?? ''

export default {
  url: get('SITE_URL').replace(/\/$/, ''),
  email: get('CONTACT_EMAIL'),
  name: 'Sopaneel Maskar',
  store: 'https://apps.apple.com/developer/id6774947841',
}
