// منطق API المشترك: يعمل محلياً (ملف JSON) وعلى Vercel (Blob خاص). store = { load(): Promise<db>, update(mutate): Promise<void> } — update يقرأ ويعدّل ويكتب بشكل آمن
const KEYS = ['raff-catalog-v1', 'raff-settings-v1', 'raff-orders-v1', 'raff-messages', 'raff-newsletter']
const PUBLIC_KEYS = ['raff-catalog-v1', 'raff-settings-v1'] // الباقي (طلبات، رسائل، مشتركون) للمدير فقط
const APPENDABLE = ['raff-orders-v1', 'raff-messages', 'raff-newsletter']
const LIMIT = 4 * 1024 * 1024

const send = (res, code, body) => {
  res.statusCode = code
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('access-control-allow-origin', '*')
  res.setHeader('access-control-allow-headers', '*')
  res.setHeader('access-control-allow-methods', 'GET,POST,PUT,OPTIONS')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}
const readBody = async (req) => {
  if (req.body !== undefined && req.body !== null) return typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body)
  return await new Promise((resolve, reject) => {
    let n = 0; const chunks = []
    req.on('data', (c) => { n += c.length; if (n > LIMIT) { reject(new Error('too big')); req.destroy() } else chunks.push(c) })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}
const arr = (db, k) => { try { return JSON.parse(db[k] || '[]') } catch { return [] } }

export function makeHandler(store, adminPassword) {
  const isAdmin = (req) => !!adminPassword && req.headers['x-admin-pass'] === adminPassword
  return async (req, res) => {
    try {
      if (req.method === 'OPTIONS') return send(res, 204, {})
      const url = new URL(req.url, 'http://x')
      const qp = url.searchParams.get('p')
      const p = qp !== null ? '/' + qp.replace(/^\//, '') : url.pathname.replace(/^\/api/, '') || '/'
      if (req.method === 'GET' && p === '/health') return send(res, 200, { ok: true })

      if (req.method === 'POST' && p === '/login') {
        const b = JSON.parse((await readBody(req)) || '{}')
        return b.password === adminPassword ? send(res, 200, { ok: true }) : send(res, 401, { error: 'bad password' })
      }
      if (req.method === 'GET' && p === '/state') {
        const db = await store.load()
        const keys = isAdmin(req) ? KEYS : PUBLIC_KEYS
        return send(res, 200, Object.fromEntries(keys.filter((k) => db[k] !== undefined).map((k) => [k, db[k]])))
      }
      let m = p.match(/^\/order\/([\w-]+)$/)
      if (req.method === 'GET' && m) {
        const o = arr(await store.load(), 'raff-orders-v1').find((x) => x.no.toUpperCase() === m[1].toUpperCase())
        return o ? send(res, 200, o) : send(res, 404, { error: 'not found' })
      }
      m = p.match(/^\/state\/([\w-]+)$/)
      if (req.method === 'PUT' && m) {
        if (!KEYS.includes(m[1])) return send(res, 404, { error: 'unknown key' })
        if (!isAdmin(req)) return send(res, 401, { error: 'admin only' })
        const body = await readBody(req)
        await store.update((db) => { db[m[1]] = body })
        return send(res, 200, { ok: true })
      }
      m = p.match(/^\/append\/([\w-]+)$/)
      if (req.method === 'POST' && m) {
        const k = m[1]
        if (!APPENDABLE.includes(k)) return send(res, 404, { error: 'unknown key' })
        const item = JSON.parse(await readBody(req))
        if (k === 'raff-orders-v1' && (!item || typeof item.no !== 'string')) return send(res, 400, { error: 'bad order' })
        await store.update((db) => {
          let list = arr(db, k)
          if (k === 'raff-orders-v1') {
            const old = list.find((o) => o.no === item.no)
            // الزبون لا يغيّر ما حدّده المدير (مرحلة التوصيل)
            if (!isAdmin(req)) {
              if (old && old.fulfil !== undefined && item.fulfil === undefined) item.fulfil = old.fulfil
              delete item.demo
            }
            list = [item, ...list.filter((o) => o.no !== item.no)].slice(0, 2000)
          } else list = [...list, item].slice(-2000)
          db[k] = JSON.stringify(list)
        })
        return send(res, 200, { ok: true })
      }
      if (req.method === 'POST' && p === '/stock') {
        const { lines, dir } = JSON.parse(await readBody(req))
        await store.update((db) => {
          const cat = JSON.parse(db['raff-catalog-v1'] || '{}')
          cat.edits ||= {}; cat.added ||= []
          for (const l of lines || []) {
            const add = cat.added.find((x) => x.slug === l.slug)
            const cur = cat.edits[l.slug]?.stock ?? add?.stock ?? 25
            const next = Math.max(0, cur + (dir === 1 ? 1 : -1) * Math.max(0, Math.min(99, +l.qty || 0)))
            if (add) add.stock = next; else cat.edits[l.slug] = { ...(cat.edits[l.slug] || {}), stock: next }
          }
          db['raff-catalog-v1'] = JSON.stringify(cat)
        })
        return send(res, 200, { ok: true })
      }
      send(res, 404, { error: 'not found' })
    } catch (e) { send(res, 400, { error: String(e.message || e) }) }
  }
}
