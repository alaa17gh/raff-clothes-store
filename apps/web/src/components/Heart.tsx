import { toggleWish, useWishlist } from '../wishlist'
import { toast } from '@raff/core/toast'

export default function Heart({ slug, name, className = '' }: { slug: string; name: string; className?: string }) {
  const on = useWishlist().includes(slug)
  return (
    <button
      type="button"
      className={`heart ${on ? 'on' : ''} ${className}`}
      aria-pressed={on}
      aria-label={on ? `إزالة ${name} من المفضّلة` : `أضف ${name} للمفضّلة`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(slug); toast(on ? 'انحذفت من المفضّلة' : 'انضافت للمفضّلة ♥') }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
    </button>
  )
}
