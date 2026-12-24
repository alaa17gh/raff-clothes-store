import { useState } from 'react'
import { digitsOnly, validateZainCash } from '@raff/core/payment'

export default function ZainForm({ busy, defaultPhone, onSubmit, label }: { busy: boolean; defaultPhone: string; onSubmit: (phone: string) => void; label: string }) {
  const [phone, setPhone] = useState(defaultPhone)
  const [otp, setOtp] = useState('')
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')
  const sendCode = () => {
    if (!validateZainCash({ phone, otp: '000000' }).length) { setSent(true); setErr('') }
    else setErr('اكتب رقم زين عراقي صحيح 07XXXXXXXXX')
  }
  return (
    <form className="cardform" noValidate onSubmit={(e) => {
      e.preventDefault()
      if (!sent) return sendCode()
      if (validateZainCash({ phone, otp }).length) return setErr('الرمز 6 أرقام')
      onSubmit(digitsOnly(phone))
    }}>
      <div className="zain" aria-hidden><b>Zain</b> Cash</div>
      <label className={`field ${err && !sent ? 'bad' : ''}`}>
        <span>رقم محفظة زين كاش</span>
        <input dir="ltr" inputMode="tel" placeholder="07xxxxxxxxx" value={phone} disabled={sent} onChange={(e) => setPhone(e.target.value)} />
      </label>
      {sent && (
        <label className={`field ${err ? 'bad' : ''}`}>
          <span>رمز التحقق (أرسلنا رمزاً على رقمك)</span>
          <input dir="ltr" inputMode="numeric" maxLength={6} autoFocus placeholder="••••••" value={otp} onChange={(e) => setOtp(digitsOnly(e.target.value))} />
        </label>
      )}
      {err && <small className="err">{err}</small>}
      <button className="btn btn-green block" disabled={busy}>{busy ? 'جاري المعالجة…' : sent ? label : 'أرسل الرمز'}</button>
      <p className="note">للتجربة: بعد «أرسل الرمز» اكتب أي 6 أرقام مثل <span className="mono">123456</span>.</p>
    </form>
  )
}
