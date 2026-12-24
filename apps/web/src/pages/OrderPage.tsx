import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { iqd } from '@raff/core/format'
import { adjustStock } from '@raff/core/products'
import { getOrder, putOrder, syncOrder, STEPS, trackStep, type Order } from '@raff/core/orders'
import { useEffect } from 'react'

export const STATUS_LABEL: Record<Order['status'], string> = {
  pending_payment: 'بانتظار الدفع', paid: 'مدفوع', cod_pending: 'الدفع عند الاستلام', cancelled: 'ملغي',
}
const methodLabel = (o: Order) =>
  o.method === 'card' ? `بطاقة ${o.payment?.brand === 'mastercard' ? 'Mastercard' : 'Visa'} •••• ${o.payment?.last4 ?? ''}`
  : o.method === 'zaincash' ? `زين كاش ${o.payment?.phone ?? ''}` : 'الدفع عند الاستلام'

export function OrderCard({ o }: { o: Order }) {
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 5000); return () => clearInterval(t) }, [])
  const step = trackStep(o)
  return (
    <>
      <div className="track">
        {step === -1 ? <div className="declined">تم إلغاء هذا الطلب.</div>
          : step === -2 ? <div className="declined">الطلب بانتظار الدفع. <Link to={`/pay/${o.no}`}>أكمل الدفع</Link></div>
          : (
            <ol>
              {STEPS.map((s, i) => <li key={s} className={i <= step ? 'on' : ''}><i>{i < step || step === 3 ? '✓' : i + 1}</i>{s}</li>)}
            </ol>
          )}
        {step >= 0 && <p className="note">تتبّع تجريبي: المراحل تتقدّم تلقائياً كل دقيقتين تقريباً.</p>}
      </div>
    </>
  )
}

export default function OrderPage() {
  const { no = '' } = useParams()
  const [sp] = useSearchParams()
  const [order, setOrder] = useState(() => getOrder(no))
  useEffect(() => { syncOrder(no).then((o) => { if (o) setOrder(o) }) }, [no])
  if (!order) return <div className="page empty"><h1>الطلب غير موجود</h1><p>الطلبات تُحفظ على هذا الجهاز فقط.</p><Link className="btn btn-dark" to="/track">تتبّع طلب</Link></div>
  const isNew = sp.get('new') === '1'
  const canCancel = order.status !== 'cancelled' && trackStep(order) < 2
  const cancel = () => {
    if (!confirm('إلغاء الطلب؟')) return
    const o: Order = { ...order, status: 'cancelled' }
    putOrder(o); setOrder(o); adjustStock(order.lines, 1)
  }
  return (
    <div className="page narrow">
      {isNew && order.status !== 'cancelled' && (
        <div className="done-hero">
          <div className="check">✓</div>
          <h1>{order.status === 'paid' ? 'تم الدفع وتأكيد طلبك' : 'تم تأكيد طلبك'}</h1>
          <p>شكراً {order.customer.name}! راح يتصل بك المندوب على <b dir="ltr">{order.customer.phone}</b>.</p>
        </div>
      )}
      <div className="receipt">
        <div className="receipt-top">
          <div><span className="note">رقم الطلب</span><br /><b className="mono">{order.no}</b></div>
          <span className={`badge-s ${order.status}`}>{STATUS_LABEL[order.status]}</span>
        </div>
        <OrderCard o={order} />
        <ul className="mini">
          {order.lines.map((l) => <li key={l.slug + l.size} className="plain"><div>{l.name}<small>{l.size} × {l.qty}</small></div><b>{iqd(l.price * l.qty)}</b></li>)}
        </ul>
        <div className="row"><span>المجموع</span><b>{iqd(order.subtotal)}</b></div>
        {order.discount > 0 && <div className="row disc"><span>خصم ({order.coupon})</span><b>− {iqd(order.discount)}</b></div>}
        <div className="row"><span>التوصيل</span><b>{order.shipping ? iqd(order.shipping) : 'مجاني'}</b></div>
        <div className="row total"><span>الإجمالي</span><b>{iqd(order.total)}</b></div>
        <div className="row"><span>طريقة الدفع</span><b>{methodLabel(order)}</b></div>
        {order.payment?.ref && order.method !== 'cod' && <div className="row"><span>مرجع العملية</span><b className="mono">{order.payment.ref}</b></div>}
        <div className="row"><span>العنوان</span><b>{order.customer.city} — {order.customer.address}</b></div>
        <div className="actions">
          <button className="btn btn-dark" onClick={() => window.print()}>طباعة الإيصال</button>
          {order.status === 'pending_payment' && <Link className="btn btn-green" to={`/pay/${order.no}`}>إكمال الدفع</Link>}
          {canCancel && <button className="btn btn-ghost" onClick={cancel}>إلغاء الطلب</button>}
          <Link className="btn btn-ghost" to="/products">متابعة التسوّق</Link>
        </div>
        <p className="note">موقع تجريبي: الدفع والتوصيل وهميّان.</p>
      </div>
    </div>
  )
}
