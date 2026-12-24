import { useSyncExternalStore } from 'react'
import { onRemoteChange, sget, sput, sstock, remoteMode } from '../remote'

export type Product = {
  slug: string
  name: string
  category: string
  price: number // دينار عراقي
  img: string
  bg: string // لون خلفية الصفحة عند اختيار القطعة
  sizes: string[]
  desc: string
  details: string[]
  pexelsId: number
  k?: number // معامل حجم الصورة (الإكسسوارات والعطور أصغر من الملابس)
  sizeLabel?: string
  stock?: number // المخزون (الافتراضي 25)
  badge?: '' | 'new' | 'best' | 'sale'
  oldPrice?: number // السعر قبل الخصم
  hidden?: boolean
  custom?: boolean // أضافه المدير من لوحة التحكم
}

const img = (f: string) => `/products/${f}.png`

const all: Product[] = [
  {
    slug: 'cobalt-hoodie', name: 'هودي أزرق كوبالت', category: 'هوديات', price: 55000,
    img: img('c37468339'), bg: '#d9e4ff', sizes: ['S', 'M', 'L', 'XL'],
    desc: 'هودي واسع بلون أزرق جريء وجيب أمامي كبير. قماش ناعم من الداخل ويحافظ على شكله بعد الغسيل.',
    details: ['قصّة أوفرسايز', 'قطن مبطّن ناعم', 'جيب كنغر أمامي', 'غسيل بارد'], pexelsId: 37468339,
  },
  {
    slug: 'sand-trench', name: 'ترنش كوت رملي', category: 'جاكيتات', price: 125000,
    img: img('c5424917'), bg: '#efe2cc', sizes: ['S', 'M', 'L'],
    desc: 'ترنش خفيف بحزام للخصر وياقة عريضة. مناسب لأجواء الخريف والربيع فوق أي إطلالة.',
    details: ['حزام قابل للضبط', 'قماش خفيف مقاوم للتجعّد', 'أكمام قابلة للطيّ', 'طول فوق الركبة'], pexelsId: 5424917,
  },
  {
    slug: 'rose-hoodie', name: 'هودي وردي بيج', category: 'هوديات', price: 48000,
    img: img('c6786666'), bg: '#f5ddd5', sizes: ['S', 'M', 'L', 'XL'],
    desc: 'هودي بلون هادئ وقصّة مريحة، بدون طبعات. يلبس مع الجينز أو مع بنطلون القماش.',
    details: ['قماش فرنسي', 'قصّة عادية', 'أساور مطّاطية', 'يتوفر بألوان ثانية قريباً'], pexelsId: 6786666,
  },
  {
    slug: 'linen-shirt', name: 'قميص كتان طبيعي', category: 'قمصان', price: 42000,
    img: img('d22441291'), bg: '#ebe5d8', sizes: ['S', 'M', 'L', 'XL'],
    desc: 'قميص كتان بياقة مدوّرة (ماندرين) وأزرار صغيرة. يبقى بارداً بالصيف ومظهره يحلو مع كل غسلة.',
    details: ['كتان 100%', 'ياقة ماندرين', 'قصّة مريحة', 'يُكوى على حرارة متوسطة'], pexelsId: 22441291,
  },
  {
    slug: 'white-tee', name: 'تيشيرت أبيض أوفرسايز', category: 'تيشيرتات', price: 25000,
    img: img('p18257675'), bg: '#e3ecee', sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    desc: 'التيشيرت الأساسي اللي ما يستغنى عنه. قطن ثقيل بياقة مرتّبة وكتف نازل.',
    details: ['قطن 240 غرام', 'ياقة مقوّاة', 'كتف نازل', 'لا يشفّ'], pexelsId: 18257675,
  },
  {
    slug: 'white-henley', name: 'قميص هنلي أبيض', category: 'قمصان', price: 38000,
    img: img('e22441295'), bg: '#ebe7e0', sizes: ['S', 'M', 'L', 'XL'],
    desc: 'قميص أبيض بأكمام قصيرة وياقة ماندرين بأزرار مزخرفة. خفيف ومريح لأيام الحر.',
    details: ['كتان وقطن', 'ياقة ماندرين', 'أكمام قصيرة', 'قصّة مستقيمة'], pexelsId: 22441295,
  },
  {
    slug: 'red-dress', name: 'فستان أحمر بكشكش', category: 'فساتين', price: 85000,
    img: img('g19895956'), bg: '#f6d5d3', sizes: ['S', 'M', 'L'],
    desc: 'فستان قصير بلون أحمر قوي وخصر مطّاطي وكشكش بالذيل. للمناسبات والطلعات المسائية.',
    details: ['قماش شيفون مبطّن', 'خصر مطّاطي', 'أكمام قصيرة', 'سحّاب خلفي'], pexelsId: 19895956,
  },
  {
    slug: 'silk-shirt', name: 'قميص ساتان كريمي', category: 'قمصان', price: 52000,
    img: img('g11674381'), bg: '#f2e7d4', sizes: ['S', 'M', 'L', 'XL'],
    desc: 'قميص كلاسيكي بأزرار صدفية وياقة مرتّبة. لمسة ناعمة ولمعة خفيفة تناسب الدوام والمناسبات.',
    details: ['ساتان ناعم', 'أزرار بلون الصدف', 'أكمام طويلة بكبّاس', 'قصّة عادية'], pexelsId: 11674381,
  },
  {
    slug: 'boxy-tee', name: 'تيشيرت أبيض بوكسي', category: 'تيشيرتات', price: 27000,
    img: img('g8148576'), bg: '#e5e9ee', sizes: ['S', 'M', 'L', 'XL'],
    desc: 'تيشيرت قصير وعريض بحواف مدوّرة. يلبس لحاله أو تحت جاكيت.',
    details: ['قطن 220 غرام', 'قصّة بوكسي', 'ياقة مضلّعة', 'حافة مدوّرة'], pexelsId: 8148576,
  },
  {
    slug: 'brown-handbag', name: 'حقيبة يد جلد بنّي', category: 'إكسسوارات', price: 95000,
    img: img('h10919291'), bg: '#d8e6e5', sizes: ['مقاس واحد'], k: 0.85, sizeLabel: 'الخيار',
    desc: 'حقيبة يد بنّية بجلد ناعم وسحّاب علوي ومقابض مريحة. تكفي الموبايل والمحفظة وأغراض اليوم.',
    details: ['جلد صناعي عالي الجودة', 'سحّاب علوي', 'جيب داخلي', 'مقابض مقوّاة'], pexelsId: 10919291,
  },
  {
    slug: 'orange-bag', name: 'حقيبة كتف برتقالية', category: 'إكسسوارات', price: 78000,
    img: img('h8502477'), bg: '#f7dcc7', sizes: ['مقاس واحد'], k: 0.8, sizeLabel: 'الخيار',
    desc: 'حقيبة صغيرة بسلسلة كتف وإبزيم كبير بارز. لمسة لون وحدها تكفي.',
    details: ['إغلاق مغناطيسي', 'سلسلة قابلة للإزالة', 'بطانة قماش', 'الأبعاد 22×15 سم'], pexelsId: 8502477,
  },
  {
    slug: 'cat-eye-sunglasses', name: 'نظارة شمسية كات-آي', category: 'إكسسوارات', price: 35000,
    img: img('h5465837'), bg: '#e4e2f1', sizes: ['مقاس واحد'], k: 0.85, sizeLabel: 'الخيار',
    desc: 'نظارة بإطار أسود وعدسات متدرّجة. حماية UV400 وشكل يناسب أغلب الوجوه.',
    details: ['حماية UV400', 'إطار خفيف', 'عدسات متدرّجة', 'تجي مع علبة وقماش تنظيف'], pexelsId: 5465837,
  },
  {
    slug: 'steel-watch', name: 'ساعة ستانلس رجالي', category: 'إكسسوارات', price: 120000,
    img: img('i20197657'), bg: '#e5e8ea', sizes: ['مقاس واحد'], k: 0.78, sizeLabel: 'الخيار',
    desc: 'ساعة بسوار ستانلس ستيل وميناء رمادي منقوش. مقاومة للرذاذ وسوار قابل للضبط.',
    details: ['ستانلس ستيل', 'مقاومة للرذاذ', 'سوار قابل للضبط', 'ضمان سنة'], pexelsId: 20197657,
  },
  {
    slug: 'leather-wallet', name: 'محفظة جلد بنّية', category: 'إكسسوارات', price: 30000,
    img: img('i15763948'), bg: '#f3e0cd', sizes: ['مقاس واحد'], k: 0.7, sizeLabel: 'الخيار',
    desc: 'محفظة رفيعة بجلد بنّي وخياطة نظيفة، فيها مكان للبطاقات والنقود.',
    details: ['جلد طبيعي', '6 جيوب للبطاقات', 'جيب للنقود', 'رفيعة وخفيفة'], pexelsId: 15763948,
  },
  {
    slug: 'perfume-rose', name: 'عطر وردي 50 مل', category: 'عطور', price: 65000,
    img: img('h16266287'), bg: '#f6e3df', sizes: ['50 مل'], k: 0.6, sizeLabel: 'الحجم',
    desc: 'عطر زهري ناعم بنفحة ورد وفانيلا. يثبت طول اليوم ويناسب الاستخدام اليومي.',
    details: ['إيو دو بارفان', 'نفحات: ورد، فانيلا، مسك', 'ثبات 6–8 ساعات', 'عبوة 50 مل'], pexelsId: 16266287,
  },
  {
    slug: 'perfume-energy', name: 'عطر إنيرجي 100 مل', category: 'عطور', price: 90000,
    img: img('h36955843'), bg: '#dde6e4', sizes: ['100 مل'], k: 0.72, sizeLabel: 'الحجم',
    desc: 'عطر منعش بنفحات حمضية وخشبية خفيفة، للنهار والدوام.',
    details: ['إيو دو تواليت', 'نفحات: حمضيات، خشب الأرز', 'ثبات 5–6 ساعات', 'عبوة 100 مل'], pexelsId: 36955843,
  },
  {
    slug: 'perfume-oud', name: 'عطر عود أسود 50 مل', category: 'عطور', price: 140000,
    img: img('h10688062'), bg: '#efe2cb', sizes: ['50 مل'], k: 0.68, sizeLabel: 'الحجم',
    desc: 'عطر شرقي بعود وعنبر وغطاء ذهبي. للمساء والمناسبات.',
    details: ['بارفان مركّز', 'نفحات: عود، عنبر، بخور', 'ثبات 10 ساعات', 'عبوة 50 مل'], pexelsId: 10688062,
  },
]

const order = ['cobalt-hoodie', 'red-dress', 'perfume-energy', 'white-tee', 'sand-trench', 'brown-handbag', 'silk-shirt',
  'rose-hoodie', 'steel-watch', 'white-henley', 'perfume-oud', 'linen-shirt', 'cat-eye-sunglasses', 'boxy-tee',
  'orange-bag', 'perfume-rose', 'leather-wallet']

export const DEFAULT_STOCK = 25
export const stockOf = (p: Product) => p.stock ?? DEFAULT_STOCK

/** ===== الكتالوج الحيّ: القطع الأساسية + تعديلات لوحة التحكم (localStorage) ===== */
export type Catalog = { edits: Record<string, Partial<Product>>; added: Product[]; removed: string[]; order: string[] }
const CKEY = 'raff-catalog-v1' as const
const empty = (): Catalog => ({ edits: {}, added: [], removed: [], order: [] })
export function loadCatalog(): Catalog {
  try { return { ...empty(), ...JSON.parse(sget(CKEY) || '{}') } } catch { return empty() }
}
let listeners: Array<() => void> = []
let version = 0
let full: Product[] = []
export let products: Product[] = []
export let categories: string[] = ['الكل']

function rebuild() {
  const c = loadCatalog()
  const baseList = order.map((s) => all.find((p) => p.slug === s)!).filter((p) => !c.removed.includes(p.slug))
  let list: Product[] = [...baseList.map((p) => ({ ...p, ...(c.edits[p.slug] || {}) })), ...c.added.map((p) => ({ ...p, ...(c.edits[p.slug] || {}), custom: true }))]
  if (c.order.length) {
    const idx = (s: string) => { const k = c.order.indexOf(s); return k < 0 ? 9999 : k }
    list = list.map((p, n) => ({ p, n })).sort((a, b) => idx(a.p.slug) - idx(b.p.slug) || a.n - b.n).map((x) => x.p)
  }
  full = list
  products = list.filter((p) => !p.hidden)
  categories = ['الكل', ...Array.from(new Set(products.map((p) => p.category)))]
}
export function saveCatalog(c: Catalog) {
  sput(CKEY, JSON.stringify(c))
  rebuild(); version++; listeners.forEach((l) => l())
}
export function resetCatalog() { sput(CKEY, '{}'); rebuild(); version++; listeners.forEach((l) => l()) }
export const allProducts = () => full
export const isBase = (slug: string) => all.some((p) => p.slug === slug)

export function useCatalog() {
  return useSyncExternalStore(
    (l) => { listeners.push(l); return () => { listeners = listeners.filter((x) => x !== l) } },
    () => version,
  )
}

/** يطرح الكميات من المخزون (أو يرجعها عند الإلغاء) */
export function adjustStock(lines: { slug: string; qty: number }[], dir: 1 | -1) {
  if (remoteMode() === 'api') { void sstock(lines, dir); return }
  const c = loadCatalog()
  for (const l of lines) {
    const p = full.find((x) => x.slug === l.slug)
    if (!p) continue
    const next = Math.max(0, stockOf(p) + dir * l.qty)
    c.edits[l.slug] = { ...(c.edits[l.slug] || {}), stock: next }
  }
  saveCatalog(c)
}

export const bySlug = (s?: string) => full.find((p) => p.slug === s)
export const sizeLabelOf = (slug?: string) => bySlug(slug)?.sizeLabel ?? 'المقاس'
rebuild()
onRemoteChange(() => { rebuild(); version++; listeners.forEach((l) => l()) })
