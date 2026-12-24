import { useState } from 'react'
import { allProducts, isBase, loadCatalog, resetCatalog, saveCatalog, stockOf, useCatalog, type Product } from '@raff/core/products'
import { iqd } from '@raff/core/format'
import { toast } from '@raff/core/toast'

const blank = (): Product => ({
  slug: 'p-' + Date.now().toString(36), name: '', category: 'قمصان', price: 30000, img: '', bg: '#eeeae2',
  sizes: ['S', 'M', 'L'], desc: '', details: [], pexelsId: 0, stock: 25, badge: '', k: 1, custom: true,
})

function readImage(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const fr = new FileReader()
    fr.onerror = () => rej(new Error('read'))
    fr.onload = () => {
      const im = new Image()
      im.onerror = () => rej(new Error('img'))
      im.onload = () => {
        const s = Math.min(1, 900 / Math.max(im.width, im.height))
        const c = document.createElement('canvas')
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s)
        c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height)
        res(c.toDataURL('image/png'))
      }
      im.src = String(fr.result)
    }
    fr.readAsDataURL(file)
  })
}

export default function AdminProducts() {
  useCatalog()
  const list = allProducts()
  const [edit, setEdit] = useState<Product | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [q, setQ] = useState('')
  const cats = Array.from(new Set(list.map((p) => p.category)))

  const patch = (slug: string, d: Partial<Product>) => {
    const c = loadCatalog()
    if (c.added.some((p) => p.slug === slug)) c.added = c.added.map((p) => (p.slug === slug ? { ...p, ...d } : p))
    else c.edits[slug] = { ...(c.edits[slug] || {}), ...d }
    saveCatalog(c)
  }
  const move = (slug: string, dir: -1 | 1) => {
    const order = list.map((p) => p.slug)
    const i = order.indexOf(slug), j = i + dir
    if (j < 0 || j >= order.length) return
    ;[order[i], order[j]] = [order[j], order[i]]
    const c = loadCatalog(); c.order = order; saveCatalog(c)
  }
  const remove = (p: Product) => {
    if (!confirm(`حذف «${p.name}» نهائياً؟`)) return
    const c = loadCatalog()
    if (isBase(p.slug)) c.removed = [...c.removed, p.slug]
    c.added = c.added.filter((x) => x.slug !== p.slug)
    delete c.edits[p.slug]; c.order = c.order.filter((s) => s !== p.slug)
    saveCatalog(c); toast('تم الحذف')
  }
  const save = () => {
    if (!edit) return
    if (!edit.name.trim()) { toast('اكتب اسم المنتج'); return }
    if (!edit.img) { toast('أضف صورة للمنتج'); return }
    if (!edit.sizes.length) { toast('أضف مقاساً أو خياراً واحداً على الأقل'); return }
    const c = loadCatalog()
    const clean: Product = { ...edit, price: Math.max(0, Math.round(edit.price)), oldPrice: edit.oldPrice && edit.oldPrice > edit.price ? edit.oldPrice : undefined, badge: edit.badge || '' }
    if (isNew) c.added = [...c.added, clean]
    else if (c.added.some((p) => p.slug === clean.slug)) c.added = c.added.map((p) => (p.slug === clean.slug ? clean : p))
    else c.edits[clean.slug] = { ...clean }
    saveCatalog(c); setEdit(null); toast(isNew ? 'تمت إضافة المنتج ✓' : 'تم حفظ التعديلات ✓')
  }
  const shown = list.filter((p) => !q.trim() || (p.name + p.category).includes(q.trim()))
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setEdit((e) => (e ? { ...e, [k]: v } : e))

  return (
    <>
      <div className="ad-head">
        <h1>المنتجات <small>{list.length}</small></h1>
        <div className="ad-actions">
          <input className="ad-search" placeholder="بحث…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn btn-green" onClick={() => { setEdit(blank()); setIsNew(true) }}>＋ منتج جديد</button>
          <button className="btn btn-ghost" onClick={() => { if (confirm('إرجاع الكتالوج لحالته الأصلية؟ تُحذف كل تعديلاتك على المنتجات.')) { resetCatalog(); toast('تم الإرجاع') } }}>إرجاع الأصل</button>
        </div>
      </div>

      <div className="ad-tablewrap">
        <table className="ad-table">
          <thead><tr><th></th><th>المنتج</th><th>القسم</th><th>السعر</th><th>المخزون</th><th>ظاهر</th><th></th></tr></thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.slug} className={p.hidden ? 'dim' : ''}>
                <td><span className="thumb" style={{ background: p.bg }}><img src={p.img} alt="" /></span></td>
                <td><b>{p.name}</b>{p.custom && <em className="tagx">مضاف</em>}{p.badge && <em className="tagx">{p.badge}</em>}</td>
                <td>{p.category}</td>
                <td>{p.oldPrice ? <s>{iqd(p.oldPrice)}</s> : null} {iqd(p.price)}</td>
                <td>
                  <span className={`stk ${stockOf(p) <= 0 ? 'out' : stockOf(p) <= 5 ? 'low' : ''}`}>{stockOf(p)}</span>
                  <button className="amini" onClick={() => patch(p.slug, { stock: stockOf(p) + 10 })}dir="ltr">+10</button>
                </td>
                <td><label className="switch"><input type="checkbox" checked={!p.hidden} onChange={(e) => patch(p.slug, { hidden: !e.target.checked })} /><i /></label></td>
                <td className="row-actions">
                  <button className="amini" onClick={() => move(p.slug, -1)} aria-label="أعلى">↑</button>
                  <button className="amini" onClick={() => move(p.slug, 1)} aria-label="أسفل">↓</button>
                  <button className="amini" onClick={() => { setEdit({ ...p }); setIsNew(false) }}>تعديل</button>
                  <button className="amini danger" onClick={() => remove(p)}>حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted note">الترتيب هنا هو ترتيب القطع على العلّاكة في الصفحة الرئيسية. القطع المخفية ما تظهر للزبائن.</p>

      {edit && (
        <div className="ad-modal" onClick={(e) => e.target === e.currentTarget && setEdit(null)}>
          <div className="ad-dialog" role="dialog" aria-label="تعديل منتج">
            <div className="ad-dialog-head"><h2>{isNew ? 'منتج جديد' : 'تعديل: ' + edit.name}</h2><button onClick={() => setEdit(null)} aria-label="إغلاق">✕</button></div>
            <div className="ad-form">
              <div className="ad-preview" style={{ background: edit.bg }}>
                {edit.img ? <img src={edit.img} alt="" style={{ ['--k' as string]: edit.k ?? 1 }} /> : <span>لا توجد صورة</span>}
              </div>
              <div className="ad-fields">
                <label className="field"><span>اسم المنتج</span><input value={edit.name} onChange={(e) => set('name', e.target.value)} /></label>
                <div className="two">
                  <label className="field"><span>القسم</span><input list="cats" value={edit.category} onChange={(e) => set('category', e.target.value)} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></label>
                  <label className="field"><span>لون الخلفية</span><input type="color" value={edit.bg} onChange={(e) => set('bg', e.target.value)} /></label>
                </div>
                <div className="two">
                  <label className="field"><span>السعر (د.ع)</span><input type="number" min={0} step={500} value={edit.price} onChange={(e) => set('price', +e.target.value)} /></label>
                  <label className="field"><span>السعر قبل الخصم (اختياري)</span><input type="number" min={0} step={500} value={edit.oldPrice ?? ''} onChange={(e) => set('oldPrice', e.target.value ? +e.target.value : undefined)} /></label>
                </div>
                <div className="two">
                  <label className="field"><span>المخزون</span><input type="number" min={0} value={edit.stock ?? 25} onChange={(e) => set('stock', Math.max(0, +e.target.value))} /></label>
                  <label className="field"><span>الشارة</span>
                    <select value={edit.badge ?? ''} onChange={(e) => set('badge', e.target.value as Product['badge'])}>
                      <option value="">بدون</option><option value="new">جديد</option><option value="best">الأكثر مبيعاً</option><option value="sale">تخفيض</option>
                    </select>
                  </label>
                </div>
                <label className="field"><span>المقاسات / الخيارات (افصل بفاصلة)</span><input value={edit.sizes.join('، ')} onChange={(e) => set('sizes', e.target.value.split(/[,،]/).map((s) => s.trim()).filter(Boolean))} /></label>
                <label className="field"><span>اسم الخيار (مقاس / حجم / خيار)</span><input value={edit.sizeLabel ?? ''} placeholder="المقاس" onChange={(e) => set('sizeLabel', e.target.value || undefined)} /></label>
                <label className="field"><span>حجم الصورة في المشهد: {(edit.k ?? 1).toFixed(2)}×</span><input type="range" min={0.4} max={1.2} step={0.05} value={edit.k ?? 1} onChange={(e) => set('k', +e.target.value)} /></label>
                <label className="field"><span>الوصف</span><textarea rows={3} value={edit.desc} onChange={(e) => set('desc', e.target.value)} /></label>
                <label className="field"><span>التفاصيل (سطر لكل نقطة)</span><textarea rows={3} value={edit.details.join('\n')} onChange={(e) => set('details', e.target.value.split('\n').filter((s) => s.trim()))} /></label>
                <label className="field"><span>الصورة (PNG بخلفية شفافة أفضل)</span>
                  <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { try { set('img', await readImage(f)) } catch { toast('تعذّر قراءة الصورة') } } }} />
                </label>
                <label className="field"><span>أو رابط صورة</span><input dir="ltr" placeholder="https://…" value={edit.img.startsWith('data:') ? '' : edit.img} onChange={(e) => set('img', e.target.value)} /></label>
              </div>
            </div>
            <div className="ad-dialog-foot">
              <button className="btn btn-ghost" onClick={() => setEdit(null)}>إلغاء</button>
              <button className="btn btn-green" onClick={save}>حفظ</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
