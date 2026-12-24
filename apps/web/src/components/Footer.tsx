import { Link } from 'react-router-dom'
import { useSettings } from '@raff/core/settings'
import { categories, useCatalog } from '@raff/core/products'

export default function Footer() {
  const st = useSettings()
  useCatalog()
  return (
    <footer className="footer">
      <div className="footer-in">
        <div className="footer-brand">
          <span className="logo small">RAFF</span>
          <p>قطع مختارة بعناية، معلّقة على علّاكتها وتوصلك لباب البيت. توصيل لكل محافظات العراق.</p>
          <div className="pay-badges" aria-label="طرق الدفع">
            <span>Visa</span><span>Mastercard</span><span>Zain Cash</span><span>الدفع عند الاستلام</span>
          </div>
        </div>
        <div>
          <h4>المتجر</h4>
          <Link to="/">الرئيسية</Link>
          <Link to="/products">كل المنتجات</Link>
          {categories.filter((c) => c !== 'الكل').map((c) => <Link key={c} to={`/products?cat=${encodeURIComponent(c)}`}>{c}</Link>)}
          <Link to="/wishlist">المفضّلة</Link>
        </div>
        <div>
          <h4>مساعدة</h4>
          <Link to="/track">تتبّع طلبك</Link>
          <Link to="/orders">طلباتي</Link>
          <Link to="/faq">الأسئلة الشائعة</Link>
          <Link to="/faq#returns">الاستبدال والإرجاع</Link>
          <Link to="/contact">تواصل معنا</Link>
        </div>
        <div>
          <h4>تواصل</h4>
          <span>{st.address}</span>
          <span dir="ltr" style={{ textAlign: 'right' }}>{st.phone}</span>
          <span>{st.hours}</span>
          <Link to="/about">من نحن</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 RAFF. جميع الحقوق محفوظة.</span>
        <span>موقع تجريبي: لا يوجد دفع حقيقي، والطلبات لا تُرسل لأي جهة. الصور من <a href="https://www.pexels.com" target="_blank" rel="noreferrer">Pexels</a>.</span>
      </div>
      <p className="site-credit" dir="ltr">© 2026 <strong>ALAA ALJANABY</strong> &nbsp;|&nbsp; Designed &amp; Built by Alaa &nbsp;|&nbsp; Baghdad, Iraq</p>
    </footer>
  )
}
