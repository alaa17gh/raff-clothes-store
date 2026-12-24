// خادم RAFF الصغير: يخزّن بيانات المتجر في ملف JSON ويشاركها بين المتجر ولوحة الإدارة. بدون أي مكتبات.
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = +process.env.PORT || 5180
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'raff2027'
const FILE = process.env.DB_FILE || join(dirname(fileURLToPath(import.meta.url)), 'data', 'db.json')
const KEYS = ['raff-catalog-v1', 'raff-settings-v1', 'raff-orders-v1', 'raff-messages', 'raff-newsletter']
const APPENDABLE = ['raff-orders-v1', 'raff-messages', 'raff-newsletter']
const LIMIT = 30 * 1024 * 1024

mkdirSync(dirname(FILE), { recursive: true })
let db = {}
if (existsSync(FILE)) { try { db = JSON.parse(readFileSync(FILE, 'utf8')) } catch { db = {} } }
const save = () => writeFileSync(FILE, JSON.stringify(db))
const arr = (k) => { try { return JSON.parse(db[k] || '[]') } catch { return [] } }

const send = (res, code, body) => {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}
const readBody = (req) => new Promise((resolve, reject) => {
  let n = 0; const chunks = []
  req.on('data', (c) => { n += c.length; if (n > LIMIT) { reject(new Error('big')); req.destroy() } else chunks.push(c) })
  req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
  req.on('error', reject)
})
const isAdmin = (req) => req.headers['x-admin-pass'] === ADMIN_PASSWORD

createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') return send(res, 204, {})
    const url = new URL(req.url, 'http://x')
    const p = url.pathname.replace(/^\/api/, '')
    if (req.method === 'GET' && p === '/state') return send(res, 200, db)
    if (req.method === 'GET' && p === '/health') return send(res, 200, { ok: true })

    if (req.method === 'POST' && p === '/login') {
      const b = JSON.parse((await readBody(req)) || '{}')
      return b.password === ADMIN_PASSWORD ? send(res, 200, { ok: true }) : send(res, 401, { error: 'bad password' })
    }
    // استبدال كامل: للمدير فقط
    let m = p.match(/^\/state\/([\w-]+)$/)
    if (req.method === 'PUT' && m) {
      if (!KEYS.includes(m[1])) return send(res, 404, { error: 'unknown key' })
      if (!isAdmin(req)) return send(res, 401, { error: 'admin only' })
      db[m[1]] = await readBody(req); save(); return send(res, 200, { ok: true })
    }
    // إضافة عنصر: مسموحة للزبائن
    m = p.match(/^\/append\/([\w-]+)$/)
    if (req.method === 'POST' && m) {
      const k = m[1]
      if (!APPENDABLE.includes(k)) return send(res, 404, { error: 'unknown key' })
      const item = JSON.parse(await readBody(req))
      let list = arr(k)
      if (k === 'raff-orders-v1') {
        if (!item || typeof item.no !== 'string') return send(res, 400, { error: 'bad order' })
        const old = list.find((o) => o.no === item.no)
        // الزبون لا يغيّر مرحلة التوصيل التي حدّدها المدير
        if (old && old.fulfil !== undefined && item.fulfil === undefined && !isAdmin(req)) item.fulfil = old.fulfil
        list = [item, ...list.filter((o) => o.no !== item.no)]
      } else list = [...list, item]
      db[k] = JSON.stringify(list); save(); return send(res, 200, { ok: true })
    }
    if (req.method === 'POST' && p === '/stock') {
      const { lines, dir } = JSON.parse(await readBody(req))
      const cat = JSON.parse(db['raff-catalog-v1'] || '{}')
      cat.edits ||= {}; cat.added ||= []
      for (const l of lines || []) {
        const add = cat.added.find((x) => x.slug === l.slug)
        const cur = cat.edits[l.slug]?.stock ?? add?.stock ?? 25
        const next = Math.max(0, cur + (dir === 1 ? 1 : -1) * Math.max(0, +l.qty || 0))
        if (add) add.stock = next; else cat.edits[l.slug] = { ...(cat.edits[l.slug] || {}), stock: next }
      }
      db['raff-catalog-v1'] = JSON.stringify(cat); save(); return send(res, 200, { ok: true })
    }
    send(res, 404, { error: 'not found' })
  } catch (e) { send(res, 400, { error: String(e.message || e) }) }
}).listen(PORT, () => console.log(`RAFF API on http://localhost:${PORT}  (data: ${FILE})`))
