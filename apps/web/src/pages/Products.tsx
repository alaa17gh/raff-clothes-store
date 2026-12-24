import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { categories, products, useCatalog, stockOf } from '@raff/core/products'
import Heart from '../components/Heart'
import { BADGES } from '../components/ProductStage'
import { iqd } from '@raff/core/format'

export default function Products() {
  useCatalog()
  const [sp, setSp] = useSearchParams()
  const cat = categories.includes(sp.get('cat') || '') ? sp.get('cat')! : 'الكل'
  const setCat = (c: string) => setSp(c === 'الكل' ? {} : { cat: c })
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('default')
  const list = products
    .filter((p) => (cat === 'الكل' || p.category === cat) && (!q.trim() || (p.name + p.category).includes(q.trim())))
    .sort((a, b) => sort === 'asc' ? a.price - b.price : sort === 'desc' ? b.price - a.price : 0)
  return (
    <div className="page">
      <div className="page-head">
        <h1>كل المنتجات</h1>
        <p>{list.length} من {products.length} قطع — كل قطعة معلّقة على علّاكتها.</p>
      </div>
      <div className="chips" role="tablist">
        {categories.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="toolbar">
        <input type="search" placeholder="ابحث عن قطعة…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="الترتيب">
          <option value="default">الترتيب: الافتراضي</option>
          <option value="asc">السعر: الأقل أولاً</option>
          <option value="desc">السعر: الأعلى أولاً</option>
        </select>
      </div>
      {!list.length && <p className="empty-in">ما لقينا قطعة بهذا البحث.</p>}
      <motion.div layout className="grid">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.div layout key={p.slug} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.35 }}>
              <Link to={`/product/${p.slug}`} className="card">
                <div className="card-img" style={{ background: p.bg }}>
                  <div className="card-rail" />
                  {p.badge && <span className={`badge-tag b-${p.badge} card-badge`}>{BADGES[p.badge]}</span>}
                  {stockOf(p) <= 0 && <span className="badge-tag b-out card-badge">نفدت</span>}
                  <Heart slug={p.slug} name={p.name} className="heart-card" />
                  <img src={p.img} alt={p.name} loading="lazy" style={{ ['--k' as string]: p.k ?? 1 }} />
                </div>
                <div className="card-info">
                  <span>{p.category}</span>
                  <h3>{p.name}</h3>
                  <b>{p.oldPrice ? <s>{iqd(p.oldPrice)}</s> : null}{iqd(p.price)}</b>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
