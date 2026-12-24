import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getSettings } from '@raff/core/settings'
import { iqd } from '@raff/core/format'
const Q = (): [string, string, string?][] => [
  ['كم يستغرق التوصيل؟', 'من 2 إلى 4 أيام عمل لكل المحافظات. التوصيل ' + iqd(getSettings().shippingFee) + ' ويصير مجاني للطلبات فوق ' + iqd(getSettings().freeFrom) + '.'],
  ['شنو طرق الدفع؟', 'الدفع عند الاستلام، بطاقة فيزا أو ماستركارد، أو زين كاش. (بالموقع التجريبي الدفع وهمي بالكامل.)'],
  ['كيف أختار مقاسي؟', 'القصّات واسعة شوية. إذا بين مقاسين، خذ الأصغر بالتيشيرتات والهوديات والأكبر بالقمصان الضيقة.'],
  ['كيف أتتبّع طلبي؟', 'من صفحة «تتبّع طلبك» اكتب رقم الطلب (RF-XXXXXX) وتشوف مرحلته.'],
  ['شنو سياسة الاستبدال والإرجاع؟', 'استبدال خلال 7 أيام من الاستلام إذا القطعة بحالتها الأصلية وعليها التعليقة. الإرجاع مقابل رصيد أو استرداد حسب الحالة.', 'returns'],
  ['هل أقدر ألغي الطلب؟', 'نعم، من صفحة الطلب قبل ما يخرج للتوصيل.'],
  ['كيف أستخدم كود الخصم؟', 'تكتبه بصفحة السلة تحت الملخّص. جرّب RAFF10 أو WELCOME أو FREESHIP.'],
]
export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  const { hash } = useLocation()
  useEffect(() => { if (hash === '#returns') setOpen(4) }, [hash])
  return (
    <div className="page narrow">
      <div className="page-head"><h1>الأسئلة الشائعة</h1></div>
      <div className="faq">
        {Q().map(([q, a, id], i) => (
          <div key={q} id={id} className={`faq-i ${open === i ? 'on' : ''}`}>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{q}<i>{open === i ? '−' : '+'}</i></button>
            {open === i && <p>{a}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}
