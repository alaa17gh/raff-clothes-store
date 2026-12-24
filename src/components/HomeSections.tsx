import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { categories, products, useCatalog } from '../data/products'
import { useSettings } from '../settings'
import { iqd } from '../lib/format'

const reveal = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.6 } }

const perks = (free: number) => [
  ['🚚', 'توصيل لكل المحافظات', `خلال 2–4 أيام. مجاني فوق ${iqd(free)}.`],
  ['💵', 'ادفع عند الاستلام', 'أو بالبطاقة وزين كاش، وانت تختار.'],
  ['↩︎', 'استبدال خلال 7 أيام', 'ما ناسبك المقاس؟ نبدّله لك.'],
  ['✦', 'ملابس، إكسسوارات، عطور', 'كل شي تحتاجه للإطلالة بمكان واحد.'],
]
const reviews = [
  ['سارة ج.', 'بغداد', 'الهودي أحسن من الصورة، القماش ثقيل وما تقلّص بعد الغسل.'],
  ['علي ح.', 'البصرة', 'وصلني الطلب بيومين والمقاس مضبوط. القميص الكتان شي خرافي.'],
  ['نور م.', 'أربيل', 'الاستبدال كان سهل وبدون أسئلة. أكيد راح أطلب مرة ثانية.'],
]

export default function HomeSections() {
  useCatalog()
  const st = useSettings()
  const cats = categories.filter((c) => c !== 'الكل')
  const [mail, setMail] = useState('')
  const [sent, setSent] = useState(false)
  const sub = (e: FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(mail)) return
    const l = JSON.parse(localStorage.getItem('raff-newsletter') || '[]'); l.push(mail)
    localStorage.setItem('raff-newsletter', JSON.stringify(l)); setSent(true)
  }
  return (
    <div className="hs">
      <section className="hs-sec hs-perks">
        {perks(st.freeFrom).map(([i, t, d], k) => (
          <motion.div key={t} className="perk" {...reveal} transition={{ duration: 0.5, delay: k * 0.08 }}>
            <span className="perk-i">{i}</span><h3>{t}</h3><p>{d}</p>
          </motion.div>
        ))}
      </section>

      <section className="hs-sec">
        <motion.div className="hs-head" {...reveal}><h2>تسوّق حسب القسم</h2><Link to="/products">كل المنتجات ←</Link></motion.div>
        <div className="cat-tiles">
          {cats.map((c, k) => {
            const p = products.find((x) => x.category === c)!
            const n = products.filter((x) => x.category === c).length
            return (
              <motion.div key={c} {...reveal} transition={{ duration: 0.5, delay: k * 0.07 }}>
                <Link to={`/products?cat=${encodeURIComponent(c)}`} className="cat-tile" style={{ background: p.bg }}>
                  <img src={p.img} alt="" loading="lazy" />
                  <b>{c}</b><span>{n} قطع</span>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="hs-sec hs-about">
        <motion.div {...reveal}>
          <span className="eyebrow">من نحن</span>
          <h2>متجر صغير، ذوق واضح.</h2>
          <p>بدأ RAFF من فكرة بسيطة: لماذا نعرض مئات القطع إذا نحتاج عشرة منها فقط؟ نختار قطعاً قليلة بقماش جيد وقصّات تعيش، ونعلّقها قدامك على العلّاكة لتشوف كل قطعة بوقتها.</p>
          <Link to="/about" className="btn btn-dark">اقرأ قصتنا</Link>
        </motion.div>
        <motion.div className="hs-stats" {...reveal}>
          <div><b>{products.length}</b><span>قطعة هذا الموسم</span></div>
          <div><b>18</b><span>محافظة نوصل لها</span></div>
          <div><b>7</b><span>أيام للاستبدال</span></div>
        </motion.div>
      </section>

      <section className="hs-sec">
        <motion.div className="hs-head" {...reveal}><h2>شنو يكولون عنّا</h2></motion.div>
        <div className="reviews">
          {reviews.map(([n, c, t], k) => (
            <motion.blockquote key={n} {...reveal} transition={{ duration: 0.5, delay: k * 0.1 }}>
              <div className="stars" aria-label="5 من 5">★★★★★</div>
              <p>{t}</p><footer><b>{n}</b> — {c}</footer>
            </motion.blockquote>
          ))}
        </div>
        <p className="note center">آراء توضيحية لعرض شكل الموقع.</p>
      </section>

      <section className="hs-sec hs-news">
        <motion.div {...reveal}>
          <h2>خصم 15% على أول طلب</h2>
          <p>اشترك بالنشرة واستخدم الكود <b className="mono">WELCOME</b> بالسلة.</p>
          {sent ? <p className="ok">تم الاشتراك ✓ كودك: <b className="mono">WELCOME</b></p> : (
            <form onSubmit={sub} className="news-form">
              <input type="email" required placeholder="بريدك الإلكتروني" value={mail} onChange={(e) => setMail(e.target.value)} dir="ltr" aria-label="البريد الإلكتروني" />
              <button className="btn btn-green">اشترك</button>
            </form>
          )}
          <small className="note">كود RAFF10 أيضاً يعطيك 10%. أسعار: من {iqd(Math.min(...products.map((p) => p.price)))}.</small>
        </motion.div>
      </section>
    </div>
  )
}
