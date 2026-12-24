// دالة Vercel: نفس المنطق لكن التخزين في Vercel Blob (خاص). المتغيّرات: ADMIN_PASSWORD, BLOB_READ_WRITE_TOKEN
import { get, put } from '@vercel/blob'
import { makeHandler } from '../handler.mjs'

const PATH = 'raff-db.json'
async function read() {
  try {
    const r = await get(PATH, { access: 'private', useCache: false })
    if (!r || !r.stream) return { db: {}, etag: undefined }
    return { db: JSON.parse(await new Response(r.stream).text()), etag: r.blob?.etag?.replace(/^W\//, '') }
  } catch { return { db: {}, etag: undefined } }
}
const write = (db, etag) => put(PATH, JSON.stringify(db), {
  access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', ...(etag ? { ifMatch: etag } : {}),
})
const store = {
  async load() { return (await read()).db },
  // قراءة ← تعديل ← كتابة مشروطة بالـ ETag، وإعادة المحاولة إذا غيّر غيرُنا الملف بنفس اللحظة
  async update(mutate) {
    for (let i = 0; i < 6; i++) {
      const { db, etag } = await read()
      mutate(db)
      try { await write(db, etag); return } catch (e) {
        if (i === 5 || !/precondition|etag|match|412/i.test(String(e?.message || e))) throw e
        await new Promise((r) => setTimeout(r, 40 + Math.random() * 120))
      }
    }
  },
}
export default makeHandler(store, process.env.ADMIN_PASSWORD)
