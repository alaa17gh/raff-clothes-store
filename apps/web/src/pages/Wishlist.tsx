import { Link } from 'react-router-dom'
import { allProducts, useCatalog, stockOf } from '@raff/core/products'
import { useWishlist } from '../wishlist'
import { iqd } from '@raff/core/format'
import Heart from '../components/Heart'

export default function Wishlist() {
  useCatalog()
  const w = useWishlist()
  const list = allProducts().filter((p) => w.includes(p.slug) && !p.hidden)
  return (
    <div className="page">
      <div className="page-head"><h1>المفضّلة</h1><p>{list.length ? `${list.length} قطعة حفظتها` : 'القطع اللي تعجبك تنحفظ هنا.'}</p></div>
      {!list.length ? (
        <div className="empty-in"><p>ما حفظت أي قطعة للحين. اضغط ♥ على أي منتج.</p><Link className="btn btn-dark" to="/products">تصفّح المنتجات</Link></div>
      ) : (
        <div className="grid">
          {list.map((p) => (
            <Link key={p.slug} to={`/product/${p.slug}`} className="card">
              <div className="card-img" style={{ background: p.bg }}>
                <div className="card-rail" />
                <Heart slug={p.slug} name={p.name} className="heart-card" />
                <img src={p.img} alt={p.name} loading="lazy" style={{ ['--k' as string]: p.k ?? 1 }} />
              </div>
              <div className="card-info"><span>{p.category}</span><h3>{p.name}</h3><b>{iqd(p.price)}{stockOf(p) <= 0 ? ' · نفدت' : ''}</b></div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
