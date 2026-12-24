// خادم محلي: يخزّن بيانات المتجر في ملف JSON ويشاركها بين المتجر ولوحة الإدارة. (على Vercel يُستعمل api/index.mjs مع Blob)
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeHandler } from './handler.mjs'

const PORT = +process.env.PORT || 5180
const FILE = process.env.DB_FILE || join(dirname(fileURLToPath(import.meta.url)), 'data', 'db.json')
mkdirSync(dirname(FILE), { recursive: true })
const store = {
  async load() { if (!existsSync(FILE)) return {}; try { return JSON.parse(readFileSync(FILE, 'utf8')) } catch { return {} } },
  async update(mutate) { const db = await this.load(); mutate(db); writeFileSync(FILE, JSON.stringify(db)) },
}
createServer(makeHandler(store, process.env.ADMIN_PASSWORD || 'raff2027')).listen(PORT, () => console.log(`RAFF API on http://localhost:${PORT}  (data: ${FILE})`))
