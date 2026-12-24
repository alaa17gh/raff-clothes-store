import { Link, useNavigate, useParams } from 'react-router-dom'
import { bySlug, products, useCatalog, stockOf } from '@raff/core/products'
import { getRecent } from '../wishlist'
import { iqd } from '@raff/core/format'
import ProductStage from '../components/ProductStage'

export default function ProductPage() {
  const { slug } = useParams()
  const nav = useNavigate()
  useCatalog()
  const p = bySlug(slug)
  if (!p || p.hidden) return <div className="page empty"><h1>القطعة غير موجودة</h1><Link className="btn btn-dark" to="/products">كل المنتجات</Link></div>
  return (
    <>
      <ProductStage slug={p.slug} onSlug={(s) => nav(`/product/${s}`, { replace: true })} />
      <section className="details" style={{ background: p.bg }}>
        <div className="details-in">
          <div>
            <h3>عن القطعة</h3>
            <p>{p.desc}</p>
          </div>
          <div>
            <h3>التفاصيل</h3>
            <ul>{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
          </div>
          <div>
            <h3>التوصيل والاستبدال</h3>
            <p>توصيل لكل المحافظات خلال 2–4 أيام. الدفع عند الاستلام. استبدال خلال 7 أيام إذا القطعة بحالتها.</p>
            <p className="credit">الصورة: <a href={`https://www.pexels.com/photo/${p.pexelsId}/`} target="_blank" rel="noreferrer">Pexels</a> (ترخيص مجاني)، تم حذف الخلفية.</p>
          </div>
        </div>
      </section>
      {(() => {
        const related = products.filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 4)
        const more = related.length < 4 ? [...related, ...products.filter((x) => x.slug !== p.slug && x.category !== p.category).slice(0, 4 - related.length)] : related
        const recent = getRecent().filter((s) => s !== p.slug).map((s) => products.find((x) => x.slug === s)).filter(Boolean).slice(0, 4) as typeof products
        const Row = ({ title, list }: { title: string; list: typeof products }) => !list.length ? null : (
          <section className="rel">
            <h3>{title}</h3>
            <div className="rel-row">
              {list.map((x) => (
                <Link key={x.slug} to={`/product/${x.slug}`} className="rel-card" style={{ background: x.bg }}>
                  <img src={x.img} alt="" style={{ ['--k' as string]: x.k ?? 1 }} loading="lazy" />
                  <span>{x.name}</span><b>{stockOf(x) <= 0 ? 'نفدت' : iqd(x.price)}</b>
                </Link>
              ))}
            </div>
          </section>
        )
        return <><Row title="قد يعجبك أيضاً" list={more} /><Row title="شاهدتها مؤخراً" list={recent} /></>
      })()}
    </>
  )
}
