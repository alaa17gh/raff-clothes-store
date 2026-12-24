import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { iqd } from '@raff/core/format'
import { getOrder, putOrder, type Order, type PayMethod } from '@raff/core/orders'
import { simulatePayment, last4 } from '@raff/core/payment'
import CardForm, { type CardValue } from '../components/CardForm'
import ZainForm from '../components/ZainForm'

type Tab = 'visa' | 'mastercard' | 'zaincash' | 'cod'
const TABS: [Tab, string][] = [['visa', 'Visa'], ['mastercard', 'Mastercard'], ['zaincash', 'زين كاش'], ['cod', 'عند الاستلام']]

export default function Pay() {
  const { no = '' } = useParams()
  const nav = useNavigate()
  const order = getOrder(no)
  const [tab, setTab] = useState<Tab>(order?.method === 'zaincash' ? 'zaincash' : 'visa')
  const [busy, setBusy] = useState(false)
  const [declined, setDeclined] = useState(false)

  if (!order) return <div className="page empty"><h1>الطلب غير موجود</h1><Link className="btn btn-dark" to="/products">كل المنتجات</Link></div>
  if (order.status !== 'pending_payment')
    return <div className="page empty"><h1>هذا الطلب {order.status === 'paid' ? 'مدفوع' : 'لا يحتاج دفعاً'} مسبقاً</h1><Link className="btn btn-dark" to={`/order/${order.no}`}>عرض الطلب</Link></div>

  const finish = (method: PayMethod, payment: NonNullable<typeof order.payment>, status: Order['status']) => {
    putOrder({ ...order, method, status, payment })
    nav(`/order/${order.no}?new=1`)
  }
  const payCard = async (c: CardValue) => {
    setBusy(true); setDeclined(false)
    const r = await simulatePayment(c.number)
    setBusy(false)
    if (!r.ok) return setDeclined(true)
    finish('card', { brand: tab, last4: last4(c.number), ref: r.ref, at: Date.now() }, 'paid')
  }
  const payZain = async (phone: string) => {
    setBusy(true); setDeclined(false)
    const r = await simulatePayment()
    setBusy(false)
    finish('zaincash', { phone: phone.slice(0, 4) + '•••' + phone.slice(-3), ref: r.ref, at: Date.now() }, 'paid')
  }
  const label = `ادفع ${iqd(order.total)}`

  return (
    <div className="page">
      <div className="page-head"><h1>الدفع</h1><p>طلب <b className="mono">{order.no}</b></p></div>
      <div className="steps" aria-hidden><b>1 السلة</b><b>2 البيانات</b><b className="on">3 الدفع</b><b>4 التأكيد</b></div>
      <div className="cart-grid">
        <div className="form">
          <div className="demo-banner">⚠ دفع تجريبي — لا يتم سحب أي مبلغ حقيقي.</div>
          <div className="tabs" role="tablist">
            {TABS.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setDeclined(false) }}>{t}</button>)}
          </div>
          {declined && <div className="declined" role="alert">رفضت البطاقة العملية (تجريبي: بطاقة تنتهي بـ 0002). جرّب بطاقة ثانية.</div>}
          {(tab === 'visa' || tab === 'mastercard') && <CardForm key={tab} brand={tab} busy={busy} onSubmit={payCard} label={label} />}
          {tab === 'zaincash' && <ZainForm busy={busy} defaultPhone={order.customer.phone} onSubmit={payZain} label={label} />}
          {tab === 'cod' && (
            <div className="cod">
              <p>تدفع <b>{iqd(order.total)}</b> نقداً للمندوب عند الاستلام.</p>
              <button className="btn btn-dark block" onClick={() => finish('cod', { ref: 'COD', at: Date.now() }, 'cod_pending')}>تأكيد الطلب بدون دفع الآن</button>
            </div>
          )}
        </div>
        <aside className="summary">
          <h3>ملخّص</h3>
          {order.lines.map((l) => <div className="row small" key={l.slug + l.size}><span>{l.name} ({l.size}) × {l.qty}</span><b>{iqd(l.price * l.qty)}</b></div>)}
          <div className="row"><span>المجموع</span><b>{iqd(order.subtotal)}</b></div>
          {order.discount > 0 && <div className="row disc"><span>خصم ({order.coupon})</span><b>− {iqd(order.discount)}</b></div>}
          <div className="row"><span>التوصيل</span><b>{order.shipping ? iqd(order.shipping) : 'مجاني'}</b></div>
          <div className="row total"><span>الإجمالي</span><b>{iqd(order.total)}</b></div>
          <p className="note">التوصيل إلى {order.customer.city} — {order.customer.address}</p>
        </aside>
      </div>
    </div>
  )
}
