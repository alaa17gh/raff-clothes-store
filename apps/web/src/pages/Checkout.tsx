import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { bySlug } from '@raff/core/products'
import { useCart } from '../cart'
import { iqd } from '@raff/core/format'
import { totals } from '@raff/core/pricing'
import { adjustStock, stockOf } from '@raff/core/products'
import { toast } from '@raff/core/toast'
import { newOrderNo, putOrder, type PayMethod } from '@raff/core/orders'
import { Summary } from './Cart'

const governorates = ['بغداد', 'البصرة', 'نينوى', 'أربيل', 'السليمانية', 'دهوك', 'كركوك', 'النجف', 'كربلاء', 'بابل', 'الأنبار', 'ديالى', 'صلاح الدين', 'واسط', 'ذي قار', 'ميسان', 'المثنى', 'القادسية']
const METHODS: [PayMethod, string, string][] = [
  ['card', 'بطاقة Visa / Mastercard', 'ادفع الآن (دفع وهمي)'],
  ['zaincash', 'زين كاش', 'برمز تحقق على رقمك (وهمي)'],
  ['cod', 'الدفع عند الاستلام', 'تدفع للمندوب'],
]

export default function Checkout() {
  const { lines, subtotal, coupon, clear } = useCart()
  const nav = useNavigate()
  const saved = (() => { try { return JSON.parse(localStorage.getItem('raff-customer') || '{}') } catch { return {} } })()
  const [f, setF] = useState({ name: saved.name || '', phone: saved.phone || '', city: saved.city || 'بغداد', address: saved.address || '', note: '' })
  const [method, setMethod] = useState<PayMethod>('card')
  const [err, setErr] = useState<Record<string, string>>({})
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }))

  if (!lines.length)
    return (
      <div className="page empty">
        <h1>ما عندك قطع بالسلة</h1>
        <Link className="btn btn-dark" to="/products">تصفّح المنتجات</Link>
      </div>
    )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 3) er.name = 'اكتب اسمك الكامل'
    if (!/^07\d{9}$/.test(f.phone.replace(/\s/g, ''))) er.phone = 'رقم عراقي مثل 07701234567'
    if (f.address.trim().length < 6) er.address = 'اكتب العنوان (المنطقة، الشارع، أقرب نقطة دالة)'
    setErr(er)
    if (Object.keys(er).length) { document.querySelector('.field.bad')?.scrollIntoView({ block: 'center' }); return }
    const short = lines.find((l) => l.qty > stockOf(bySlug(l.slug)!))
    if (short) { toast(`«${bySlug(short.slug)!.name}» المتوفر منها ${stockOf(bySlug(short.slug)!)} فقط`); return }
    const t = totals(subtotal, coupon)
    const no = newOrderNo()
    localStorage.setItem('raff-customer', JSON.stringify({ name: f.name, phone: f.phone, city: f.city, address: f.address }))
    putOrder({
      no, createdAt: Date.now(),
      customer: { ...f, phone: f.phone.replace(/\s/g, '') },
      lines: lines.map((l) => { const p = bySlug(l.slug)!; return { slug: l.slug, name: p.name, size: l.size, qty: l.qty, price: p.price } }),
      subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total, coupon: t.coupon,
      method, status: method === 'cod' ? 'cod_pending' : 'pending_payment',
      payment: method === 'cod' ? { ref: 'COD', at: Date.now() } : undefined,
    })
    adjustStock(lines, -1)
    clear()
    nav(method === 'cod' ? `/order/${no}?new=1` : `/pay/${no}`)
  }

  const field = (k: 'name' | 'phone' | 'address', label: string, props: object = {}) => (
    <label className={`field ${err[k] ? 'bad' : ''}`}>
      <span>{label}</span>
      <input value={f[k]} onChange={(e) => set(k, e.target.value)} {...props} />
      {err[k] && <small>{err[k]}</small>}
    </label>
  )

  return (
    <div className="page">
      <div className="page-head"><h1>إتمام الطلب</h1></div>
      <div className="steps" aria-hidden><b>1 السلة</b><b className="on">2 البيانات</b><b>3 الدفع</b><b>4 التأكيد</b></div>
      <form className="cart-grid" onSubmit={submit} noValidate>
        <div className="form">
          <h3>بيانات التوصيل</h3>
          {field('name', 'الاسم الكامل', { autoComplete: 'name' })}
          {field('phone', 'رقم الهاتف', { inputMode: 'tel', dir: 'ltr', placeholder: '07xxxxxxxxx', autoComplete: 'tel' })}
          <label className="field">
            <span>المحافظة</span>
            <select value={f.city} onChange={(e) => set('city', e.target.value)}>
              {governorates.map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          {field('address', 'العنوان بالتفصيل')}
          <label className="field">
            <span>ملاحظات للمندوب (اختياري)</span>
            <textarea rows={2} value={f.note} onChange={(e) => set('note', e.target.value)} />
          </label>
          <fieldset className="pay">
            <legend>طريقة الدفع</legend>
            {METHODS.map(([m, t, d]) => (
              <label key={m} className={`pay-opt ${method === m ? 'on' : ''}`}>
                <input type="radio" name="m" checked={method === m} onChange={() => setMethod(m)} />
                <span>{t}<small>{d}</small></span>
              </label>
            ))}
          </fieldset>
        </div>

        <aside className="summary">
          <h3>طلبك</h3>
          <ul className="mini">
            {lines.map((l) => {
              const p = bySlug(l.slug)!
              return (
                <li key={l.slug + l.size}>
                  <span style={{ background: p.bg }}><img src={p.img} alt="" /></span>
                  <div>{p.name}<small>{l.size} × {l.qty}</small></div>
                  <b>{iqd(p.price * l.qty)}</b>
                </li>
              )
            })}
          </ul>
          <Summary />
          <button className="btn btn-green block" type="submit">{method === 'cod' ? 'تأكيد الطلب' : 'المتابعة للدفع'}</button>
          <p className="note">موقع تجريبي: ما يتم أي دفع حقيقي.</p>
        </aside>
      </form>
    </div>
  )
}
