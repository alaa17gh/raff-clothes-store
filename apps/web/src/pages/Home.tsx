import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionTemplate, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { products, useCatalog } from '@raff/core/products'
import { iqd } from '@raff/core/format'
import ProductStage from '../components/ProductStage'
import Hook from '../components/Hook'
import HomeSections from '../components/HomeSections'

const STEP = 62 // vh لكل قطعة

function Garment({ i, pos, onPick }: { i: number; pos: MotionValue<number>; onPick: (i: number) => void }) {
  const p = products[i]
  const d = useTransform(pos, (v) => i - v)
  const bell = useTransform(d, (v) => { const t = 1 - Math.min(1, Math.abs(v)); return t * t * (3 - 2 * t) })
  const x = useTransform(d, (v) => -v) // RTL: القطعة التالية على اليسار
  const scale = useTransform(bell, [0, 1], [0.52, 1])
  const drop = bell
  const opacity = useTransform(d, (v) => 1 - Math.min(1, Math.max(0, (Math.abs(v) - 1.7) / 0.8)))
  const z = useTransform(bell, (v) => Math.round(v * 10))
  const transform = useMotionTemplate`translateX(-50%) translateX(calc(var(--sp) * ${x})) translateY(calc(var(--drop) * ${drop})) scale(${scale})`
  const wireH = useMotionTemplate`calc(var(--drop) * ${drop})`
  const wireT = useMotionTemplate`translateX(-50%) translateX(calc(var(--sp) * ${x}))`
  return (
    <>
    <motion.span className="wire" style={{ height: wireH, transform: wireT, opacity, zIndex: 1 }} aria-hidden />
    <motion.button
      className="garment"
      style={{ transform, opacity, zIndex: z, ['--k' as string]: p.k ?? 1 }}
      onClick={() => onPick(i)}
      aria-label={`${p.name} — ${iqd(p.price)}`}
    >
      <span className="sway">
        <Hook />
        <img src={p.img} alt="" draggable={false} />
      </span>
    </motion.button>
    </>
  )
}

export default function Home() {
  useCatalog()
  const N = products.length
  const box = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] })
  const pos = useSpring(useTransform(scrollYProgress, (v) => v * (N - 1)), { stiffness: 110, damping: 26, mass: 0.6 })
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  useMotionValueEvent(pos, 'change', (v) => setActive(Math.max(0, Math.min(N - 1, Math.round(v)))))

  const bg = useTransform(scrollYProgress, products.map((_, k) => k / (N - 1)), products.map((p) => p.bg))

  const scrollTo = (i: number) => {
    const el = box.current
    if (!el) return
    const top = el.offsetTop + (i / (N - 1)) * (el.offsetHeight - window.innerHeight)
    window.scrollTo({ top, behavior: 'smooth' })
  }
  const pick = (i: number) => (i === active ? setOpen(products[i].slug) : scrollTo(i))

  useEffect(() => {
    document.documentElement.classList.add('snap')
    return () => document.documentElement.classList.remove('snap')
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])
  useEffect(() => {
    if (open) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') scrollTo(Math.min(N - 1, active + 1))
      if (e.key === 'ArrowRight') scrollTo(Math.max(0, active - 1))
      if (e.key === 'Enter') setOpen(products[active].slug)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const cur = products[active]

  return (
    <>
      <div className="home-scroll" ref={box} style={{ height: `calc(100vh + ${(N - 1) * STEP}vh)` }}>
        {products.map((_, k) => <i key={k} className="snap-pt" style={{ top: `${k * STEP}vh` }} />)}
        <motion.div className="scene" style={{ backgroundColor: bg }}>
          <div className="stage-glow" />
          <div className="rail" aria-hidden><span /></div>
          {products.map((_, k) => <Garment key={k} i={k} pos={pos} onPick={pick} />)}

          <AnimatePresence mode="wait">
            <motion.div
              key={cur.slug}
              className="scene-label"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
            >
              <span className="panel-cat">{cur.category}</span>
              <strong>{cur.name}</strong>
              <em>{iqd(cur.price)}</em>
              <button className="btn btn-dark" onClick={() => setOpen(cur.slug)}>افتح القطعة</button>
            </motion.div>
          </AnimatePresence>

          <div className="scene-hint" aria-hidden>
            <span className="mouse" /> مرّر للأسفل لتنزل القطعة التالية
          </div>
          <div className="dots">
            {products.map((p, k) => (
              <button key={p.slug} className={k === active ? 'on' : ''} onClick={() => scrollTo(k)} aria-label={p.name} />
            ))}
          </div>
        </motion.div>
      </div>
      <HomeSections />

      <AnimatePresence>
        {open && (
          <ProductStage key="stage" overlay slug={open} onSlug={setOpen} onClose={() => setOpen(null)} />
        )}
      </AnimatePresence>
    </>
  )
}
