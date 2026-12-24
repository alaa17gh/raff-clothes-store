import { useState } from 'react'
import { DEFAULTS, getSettings, resetSettings, saveSettings, useSettings, type Coupon } from '../settings'
import { toast } from '../toast'

/* ===== الكوبونات ===== */
export function AdminCoupons() {
  const st = useSettings()
  const [code, setCode] = useState('')
  const [pct, setPct] = useState(10)
  const [ship, setShip] = useState(false)
  const put = (coupons: Record<string, Coupon>) => saveSettings({ ...getSettings(), coupons })
  const add = () => {
    const c = code.trim().toUpperCase()
    if (!/^[A-Z0-9]{3,16}$/.test(c)) { toast('الكود حروف إنجليزية وأرقام (3–16)'); return }
    if (st.coupons[c]) { toast('الكود موجود'); return }
    if (!ship && (pct < 1 || pct > 90)) { toast('النسبة من 1 إلى 90'); return }
    put({ ...st.coupons, [c]: ship ? { label: 'توصيل مجاني', freeShip: true, active: true } : { label: `خصم ${pct}%`, pct, active: true } })
    setCode(''); toast('تمت إضافة الكوبون ✓')
  }
  return (
    <>
      <div className="ad-head"><h1>الكوبونات</h1></div>
      <div className="ad-card">
        <h3>كوبون جديد</h3>
        <div className="ad-inline">
          <label className="field"><span>الكود</span><input dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SUMMER20" /></label>
          <label className="field"><span>نسبة الخصم %</span><input type="number" min={1} max={90} value={pct} disabled={ship} onChange={(e) => setPct(+e.target.value)} /></label>
          <label className="achk"><input type="checkbox" checked={ship} onChange={(e) => setShip(e.target.checked)} /> توصيل مجاني بدل الخصم</label>
          <button className="btn btn-green" onClick={add}>إضافة</button>
        </div>
      </div>
      <div className="ad-tablewrap">
        <table className="ad-table">
          <thead><tr><th>الكود</th><th>الوصف</th><th>فعّال</th><th></th></tr></thead>
          <tbody>
            {Object.entries(st.coupons).map(([k, c]) => (
              <tr key={k} className={c.active ? '' : 'dim'}>
                <td><b dir="ltr">{k}</b></td>
                <td>{c.label}</td>
                <td><label className="switch"><input type="checkbox" checked={c.active} onChange={(e) => put({ ...st.coupons, [k]: { ...c, active: e.target.checked } })} /><i /></label></td>
                <td><button className="amini danger" onClick={() => { const n = { ...st.coupons }; delete n[k]; put(n) }}>حذف</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ===== الرسائل والنشرة ===== */
type Msg = { id?: string; name: string; contact: string; msg: string; at: number; read?: boolean }
const loadMsgs = (): Msg[] => { try { return JSON.parse(localStorage.getItem('raff-messages') || '[]') } catch { return [] } }
const loadMails = (): string[] => { try { return (JSON.parse(localStorage.getItem('raff-newsletter') || '[]') as unknown[]).map((m) => (typeof m === 'string' ? m : String((m as { mail?: string }).mail))) } catch { return [] } }

export function AdminInbox() {
  const [msgs, setMsgs] = useState(loadMsgs)
  const [mails, setMails] = useState(loadMails)
  const saveM = (l: Msg[]) => { localStorage.setItem('raff-messages', JSON.stringify(l)); setMsgs(l) }
  const sorted = msgs.map((m, i) => ({ m, i })).sort((a, b) => b.m.at - a.m.at)
  return (
    <>
      <div className="ad-head"><h1>الرسائل والنشرة</h1></div>
      <section className="ad-card">
        <h3>رسائل «تواصل معنا» <small>{msgs.filter((m) => !m.read).length} جديدة</small></h3>
        {!msgs.length && <p className="muted">ما وصلت رسائل بعد. أرسل واحدة من صفحة «تواصل» لتجربتها.</p>}
        {sorted.map(({ m, i }) => (
          <div key={i} className={`msg ${m.read ? '' : 'unread'}`}>
            <div className="msg-top"><b>{m.name}</b><span dir="ltr">{m.contact}</span><time>{new Date(m.at).toLocaleString('en-GB')}</time></div>
            <p>{m.msg}</p>
            <div className="row-actions">
              <button className="amini" onClick={() => saveM(msgs.map((x, k) => (k === i ? { ...x, read: !x.read } : x)))}>{m.read ? 'اعتباره جديداً' : 'تم القراءة'}</button>
              <button className="amini danger" onClick={() => saveM(msgs.filter((_, k) => k !== i))}>حذف</button>
            </div>
          </div>
        ))}
      </section>
      <section className="ad-card">
        <h3>مشتركو النشرة <small>{mails.length}</small></h3>
        {!mails.length && <p className="muted">لا يوجد مشتركون.</p>}
        <div className="mails">
          {mails.map((m, i) => (
            <span key={i} className="mailchip" dir="ltr">{m}<button aria-label="حذف" onClick={() => { const n = mails.filter((_, k) => k !== i); localStorage.setItem('raff-newsletter', JSON.stringify(n)); setMails(n) }}>✕</button></span>
          ))}
        </div>
        {!!mails.length && <button className="btn btn-ghost" onClick={() => { navigator.clipboard?.writeText(mails.join(', ')); toast('تم نسخ القائمة') }}>نسخ كل الإيميلات</button>}
      </section>
    </>
  )
}

/* ===== الإعدادات ===== */
export function AdminSettings() {
  const cur = useSettings()
  const [s, setS] = useState(cur)
  const set = <K extends keyof typeof s>(k: K, v: (typeof s)[K]) => setS((x) => ({ ...x, [k]: v }))
  return (
    <>
      <div className="ad-head">
        <h1>إعدادات الموقع</h1>
        <div className="ad-actions">
          <button className="btn btn-ghost" onClick={() => { if (confirm('إرجاع الإعدادات الافتراضية؟')) { resetSettings(); setS({ ...DEFAULTS }); toast('تم الإرجاع') } }}>إرجاع الافتراضي</button>
          <button className="btn btn-green" onClick={() => { saveSettings(s); toast('تم حفظ الإعدادات ✓') }}>حفظ</button>
        </div>
      </div>

      <section className="ad-card">
        <h3>شريط الأخبار الأخضر (أسفل الموقع)</h3>
        <label className="field"><span>سطر لكل خبر — اكتب {'{free}'} لعرض حدّ الشحن المجاني تلقائياً</span>
          <textarea rows={6} value={s.ticker.join('\n')} onChange={(e) => set('ticker', e.target.value.split('\n'))} />
        </label>
      </section>

      <section className="ad-card">
        <h3>شريط الإعلان العلوي</h3>
        <label className="achk"><input type="checkbox" checked={s.announce.on} onChange={(e) => set('announce', { ...s.announce, on: e.target.checked })} /> إظهار الشريط</label>
        <label className="field"><span>النص</span><input value={s.announce.text} onChange={(e) => set('announce', { ...s.announce, text: e.target.value })} /></label>
      </section>

      <section className="ad-card">
        <h3>التوصيل</h3>
        <div className="two">
          <label className="field"><span>سعر التوصيل (د.ع)</span><input type="number" min={0} step={500} value={s.shippingFee} onChange={(e) => set('shippingFee', Math.max(0, +e.target.value))} /></label>
          <label className="field"><span>توصيل مجاني فوق (د.ع)</span><input type="number" min={0} step={5000} value={s.freeFrom} onChange={(e) => set('freeFrom', Math.max(0, +e.target.value))} /></label>
        </div>
      </section>

      <section className="ad-card">
        <h3>معلومات التواصل (تظهر بالفوتر وصفحة تواصل)</h3>
        <div className="two">
          <label className="field"><span>العنوان</span><input value={s.address} onChange={(e) => set('address', e.target.value)} /></label>
          <label className="field"><span>الهاتف</span><input dir="ltr" value={s.phone} onChange={(e) => set('phone', e.target.value)} /></label>
        </div>
        <label className="field"><span>ساعات الدوام</span><input value={s.hours} onChange={(e) => set('hours', e.target.value)} /></label>
      </section>

      <section className="ad-card">
        <h3>حيوية الموقع</h3>
        <label className="achk"><input type="checkbox" checked={s.livePopups} onChange={(e) => set('livePopups', e.target.checked)} /> إشعارات «فلان طلب قطعة» الصغيرة (توضيحية)</label>
      </section>
    </>
  )
}
