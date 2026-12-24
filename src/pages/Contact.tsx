import { useState, type FormEvent } from 'react'
import { useSettings } from '../settings'
export default function Contact() {
  const st = useSettings()
  const [f, setF] = useState({ name: '', contact: '', msg: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [ok, setOk] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 2) er.name = 'اكتب اسمك'
    if (!/^(07\d{9}|\S+@\S+\.\S+)$/.test(f.contact.trim())) er.contact = 'رقم هاتف عراقي أو بريد إلكتروني'
    if (f.msg.trim().length < 5) er.msg = 'اكتب رسالتك'
    setErr(er)
    if (Object.keys(er).length) return
    const l = JSON.parse(localStorage.getItem('raff-messages') || '[]'); l.push({ ...f, at: Date.now(), id: Math.random().toString(36).slice(2), read: false })
    localStorage.setItem('raff-messages', JSON.stringify(l)); setOk(true)
  }
  return (
    <div className="page">
      <div className="page-head"><h1>تواصل معنا</h1><p>نرد عادةً خلال ساعات.</p></div>
      <div className="cart-grid">
        {ok ? (
          <div className="form"><h3>وصلتنا رسالتك ✓</h3><p>شكراً {f.name}، راح نتواصل وياك قريباً.</p></div>
        ) : (
          <form className="form" onSubmit={submit} noValidate>
            <label className={`field ${err.name ? 'bad' : ''}`}><span>الاسم</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />{err.name && <small>{err.name}</small>}</label>
            <label className={`field ${err.contact ? 'bad' : ''}`}><span>رقم الهاتف أو البريد</span><input dir="ltr" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} />{err.contact && <small>{err.contact}</small>}</label>
            <label className={`field ${err.msg ? 'bad' : ''}`}><span>الرسالة</span><textarea rows={5} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} />{err.msg && <small>{err.msg}</small>}</label>
            <button className="btn btn-green">إرسال</button>
          </form>
        )}
        <aside className="summary">
          <h3>معلومات التواصل</h3>
          <div className="row"><span>العنوان</span><b>{st.address}</b></div>
          <div className="row"><span>الهاتف</span><b dir="ltr">{st.phone}</b></div>
          <div className="row"><span>واتساب</span><b dir="ltr">{st.phone}</b></div>
          <div className="row"><span>الدوام</span><b>{st.hours}</b></div>
          <p className="note">بيانات توضيحية للموقع التجريبي.</p>
        </aside>
      </div>
    </div>
  )
}
