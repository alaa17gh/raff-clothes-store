import { useState } from 'react'
import { cardBrand, groupCardNumber, validateCard, digitsOnly, type PaymentError } from '@raff/core/payment'

export type CardValue = { number: string; name: string; expiry: string; cvv: string }
const MSG: Partial<Record<PaymentError, string>> = {
  cardNumber: 'رقم البطاقة غير صحيح', cardBrand: 'الرقم لا يطابق النوع المختار',
  cardName: 'اكتب الاسم الظاهر على البطاقة', cardExpiry: 'تاريخ الانتهاء غير صحيح', cardCvv: 'CVV من 3 أرقام',
}

export default function CardForm({ brand, busy, onSubmit, label }: { brand: 'visa' | 'mastercard'; busy: boolean; onSubmit: (c: CardValue) => void; label: string }) {
  const [c, setC] = useState<CardValue>({ number: '', name: '', expiry: '', cvv: '' })
  const [errs, setErrs] = useState<PaymentError[]>([])
  const [flip, setFlip] = useState(false)
  const detected = cardBrand(c.number)
  const set = (k: keyof CardValue, v: string) => setC((s) => ({ ...s, [k]: v }))
  const exp = (v: string) => { const d = digitsOnly(v).slice(0, 4); return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d }
  const err = (e: PaymentError) => errs.includes(e) && <small>{MSG[e]}</small>
  return (
    <form className="cardform" noValidate onSubmit={(e) => {
      e.preventDefault()
      const er = validateCard(c, brand); setErrs(er)
      if (!er.length) onSubmit(c)
    }}>
      <div className={`cc ${flip ? 'flip' : ''} ${detected || brand}`} aria-hidden>
        <div className="cc-face cc-front">
          <span className="cc-brand">{(detected || brand) === 'visa' ? 'VISA' : 'Mastercard'}</span>
          <span className="cc-chip" />
          <span className="cc-num" dir="ltr">{groupCardNumber(c.number) || '•••• •••• •••• ••••'}</span>
          <span className="cc-row"><em>{c.name || 'الاسم على البطاقة'}</em><em dir="ltr">{c.expiry || 'MM/YY'}</em></span>
        </div>
        <div className="cc-face cc-back"><span className="cc-strip" /><span className="cc-cvv" dir="ltr">{c.cvv.padEnd(3, '•')}</span></div>
      </div>
      <label className={`field ${errs.includes('cardNumber') || errs.includes('cardBrand') ? 'bad' : ''}`}>
        <span>رقم البطاقة</span>
        <input dir="ltr" inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" value={groupCardNumber(c.number)} onChange={(e) => set('number', e.target.value)} onFocus={() => setFlip(false)} />
        {err('cardNumber')}{err('cardBrand')}
      </label>
      <label className={`field ${errs.includes('cardName') ? 'bad' : ''}`}>
        <span>الاسم على البطاقة</span>
        <input dir="ltr" autoComplete="cc-name" value={c.name} onChange={(e) => set('name', e.target.value.toUpperCase())} onFocus={() => setFlip(false)} />
        {err('cardName')}
      </label>
      <div className="two">
        <label className={`field ${errs.includes('cardExpiry') ? 'bad' : ''}`}>
          <span>الانتهاء</span>
          <input dir="ltr" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={c.expiry} onChange={(e) => set('expiry', exp(e.target.value))} onFocus={() => setFlip(false)} />
          {err('cardExpiry')}
        </label>
        <label className={`field ${errs.includes('cardCvv') ? 'bad' : ''}`}>
          <span>CVV</span>
          <input dir="ltr" inputMode="numeric" autoComplete="cc-csc" maxLength={3} placeholder="123" value={c.cvv} onChange={(e) => set('cvv', digitsOnly(e.target.value))} onFocus={() => setFlip(true)} onBlur={() => setFlip(false)} />
          {err('cardCvv')}
        </label>
      </div>
      <button className="btn btn-green block" disabled={busy}>{busy ? 'جاري المعالجة…' : label}</button>
      <p className="note">للتجربة: <span dir="ltr" className="mono">{brand === 'visa' ? '4242 4242 4242 4242' : '5555 5555 5555 4444'}</span> تنجح، والبطاقة <span dir="ltr" className="mono">{brand === 'visa' ? '4000 0000 0000 0002' : '5100 0006 0000 0002'}</span> تُرفض (أي رقم صحيح ينتهي بـ 0002).</p>
    </form>
  )
}
