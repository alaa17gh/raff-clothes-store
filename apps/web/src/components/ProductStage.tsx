import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { products, bySlug, useCatalog, stockOf } from '@raff/core/products'
import Heart from './Heart'
import { toast } from '@raff/core/toast'
import { pushRecent } from '../wishlist'
import { iqd } from '@raff/core/format'
import { useCart } from '../cart'
import { useWindowSize } from '../lib/useWindowSize'
import Hook from './Hook'

export const BADGES = { new: 'جديد', best: 'الأكثر مبيعاً', sale: 'تخفيض' } as const

type Props = {
  slug: string
  onSlug: (slug: string) => void
  onClose?: () => void
  overlay?: boolean
}

/** عرض القطعة: القطعة بالنص، الجانبية مضبّبة، أسهم تنقّل، ومعلومات الشراء */
export default function ProductStage({ slug, onSlug, onClose, overlay }: Props) {
  useCatalog()
  const N = products.length
  const p = bySlug(slug)!
  const i = products.findIndex((x) => x.slug === slug)
  const { w } = useWindowSize()
  const sx = Math.min(w * 0.36, 430)
  const { add, lines } = useCart()
  const [size, setSize] = useState('')
  const [warn, setWarn] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(() => { setSize(''); setWarn(false); setAdded(false); pushRecent(slug) }, [slug])

  const go = (d: number) => onSlug(products[(i + d + N) % N].slug)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') go(1)
      else if (e.key === 'ArrowRight') go(-1)
      else if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const stock = stockOf(p)
  const soldOut = stock <= 0
  const inCart = lines.filter((l) => l.slug === slug).reduce((n, l) => n + l.qty, 0)

  const addToCart = () => {
    if (soldOut) return
    if (!size) { setWarn(true); return }
    if (inCart >= stock) { toast(`المتوفر من هذه القطعة ${stock} فقط`); return }
    add(slug, size)
    setAdded(true)
    toast(`انضافت «${p.name}» للسلة`)
  }

  return (
    <motion.section
      className={`stage ${overlay ? 'stage-overlay' : ''}`}
      initial={overlay ? { opacity: 0 } : false}
      animate={{ opacity: 1, backgroundColor: p.bg }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      aria-label={p.name}
    >
      <div className="stage-glow" />
      <div className="rail" aria-hidden><span /></div>

      {overlay && onClose && (
        <button className="stage-close" onClick={onClose} aria-label="إغلاق">
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
      )}

      <div className="stage-row">
        {products.map((q, idx) => {
          let off = idx - i
          if (off > N / 2) off -= N
          if (off < -N / 2) off += N
          const center = off === 0
          const near = Math.abs(off) === 1
          return (
            <motion.div
              key={q.slug}
              className="stage-item"
              initial={false}
              animate={{
                x: -off * sx,
                y: center ? 46 : 0,
                scale: center ? 1 : 0.62,
                opacity: center ? 1 : near ? 0.8 : 0,
                filter: center ? 'blur(0px)' : 'blur(9px)',
              }}
              transition={{ type: 'spring', stiffness: 130, damping: 20, mass: 0.9 }}
              style={{ zIndex: center ? 3 : 1, pointerEvents: near ? 'auto' : 'none', ['--k' as string]: q.k ?? 1 }}
              onClick={() => near && go(off)}
              aria-hidden={!center}
            >
              <Hook />
              <img src={q.img} alt={center ? q.name : ''} draggable={false} />
            </motion.div>
          )
        })}
      </div>

      <button className="arrow arrow-right" onClick={() => go(-1)} aria-label="القطعة السابقة">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg>
      </button>
      <button className="arrow arrow-left" onClick={() => go(1)} aria-label="القطعة التالية">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
      </button>

      <motion.div
        key={slug}
        className="panel"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="panel-main">
          <span className="panel-cat">{p.category}</span>
          <h2 className="panel-name">{overlay ? <Link to={`/product/${p.slug}`}>{p.name}</Link> : p.name}</h2>
          <div className="panel-price">
            {p.oldPrice ? <s>{iqd(p.oldPrice)}</s> : null}{iqd(p.price)}
            {p.badge && <span className={`badge-tag b-${p.badge}`}>{BADGES[p.badge]}</span>}
          </div>
          {!soldOut && stock <= 5 && <div className="low-stock">باقي {stock} فقط!</div>}
        </div>

        <div className="panel-size">
          <div className={`panel-label ${warn ? 'warn' : ''}`}>{warn ? 'اختر ' + (p.sizeLabel ?? 'المقاس') + ' أولاً' : (p.sizeLabel ?? 'المقاس')}</div>
          <div className="sizes" role="radiogroup" aria-label={p.sizeLabel ?? 'المقاس'}>
            {p.sizes.map((s) => (
              <button
                key={s}
                role="radio"
                aria-checked={size === s}
                className={`size ${size === s ? 'on' : ''}`}
                onClick={() => { setSize(s); setWarn(false); setAdded(false) }}
              >{s}</button>
            ))}
          </div>
        </div>

        <div className="panel-buy">
          <button className={`btn btn-green ${added ? 'done' : ''}`} onClick={addToCart} disabled={soldOut}>
            {soldOut ? 'نفدت الكمية' : added ? 'تمت الإضافة ✓' : 'أضف للسلة'}
          </button>
          <Heart slug={p.slug} name={p.name} className="heart-panel" />
          {(added || inCart > 0) && <Link to="/cart" className="panel-cartlink">عرض السلة ({inCart})</Link>}
        </div>
      </motion.div>
    </motion.section>
  )
}
