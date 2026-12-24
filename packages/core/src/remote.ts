/**
 * طبقة البيانات المشتركة بين المتجر ولوحة الإدارة (موقعان مختلفان = origin مختلف، فلا يشتركان بـ localStorage).
 * عند الإقلاع نجلب الحالة من خادم صغير (apps/api) ونخزّنها بالذاكرة، فتبقى كل القراءات متزامنة.
 * إذا الخادم غير متصل ينزل الوضع تلقائياً إلى localStorage (المتجر يشتغل لوحده).
 */
export const SHARED = ['raff-catalog-v1', 'raff-settings-v1', 'raff-orders-v1', 'raff-messages', 'raff-newsletter'] as const
export type SharedKey = (typeof SHARED)[number]

const API: string = (typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL) || '/api'
const mem: Record<string, string> = {}
let mode: 'api' | 'local' = 'local'
const subs: Array<() => void> = []

export const remoteMode = () => mode
export const onRemoteChange = (f: () => void) => { subs.push(f) }
const emit = () => subs.forEach((f) => f())

const adminPass = () => { try { return sessionStorage.getItem('raff-admin-pass') || '' } catch { return '' } }
export const isAdmin = () => adminPass() !== ''
export const setAdminPass = (p: string) => sessionStorage.setItem('raff-admin-pass', p)
export const clearAdminPass = () => sessionStorage.removeItem('raff-admin-pass')

async function fetchState(): Promise<boolean> {
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 2500)
    const r = await fetch(API + '/state', { signal: ctl.signal, cache: 'no-store', headers: { 'x-admin-pass': adminPass() } }); clearTimeout(t)
    if (!r.ok) return false
    const s: Record<string, string> = await r.json()
    SHARED.forEach((k) => { if (s[k] !== undefined) mem[k] = s[k]; else delete mem[k] })
    mode = 'api'
    return true
  } catch { return false }
}

/** يُستدعى قبل تشغيل التطبيق. */
export async function boot() {
  if (!(await fetchState())) { mode = 'local' }
  emit()
}
/** إعادة جلب الحالة (استطلاع دوري) وتنبيه المشتركين. */
export async function refresh() { if (mode === 'api' && (await fetchState())) emit() }
export function startPolling(ms = 15000) {
  setInterval(() => { if (!document.hidden) refresh() }, ms)
  window.addEventListener('focus', refresh)
}

export function sget(k: SharedKey): string | null {
  if (mode === 'api') return mem[k] ?? null
  try { return localStorage.getItem(k) } catch { return null }
}
const headers = () => ({ 'content-type': 'application/json', 'x-admin-pass': adminPass() })

/** استبدال كامل للقيمة (للمدير فقط). */
export function sput(k: SharedKey, v: string) {
  if (mode === 'api') {
    mem[k] = v
    fetch(`${API}/state/${k}`, { method: 'PUT', headers: headers(), body: v }).then((r) => { if (r.status === 401) alert('انتهت جلسة الإدارة، سجّل الدخول من جديد.') }).catch(() => {})
  } else { try { localStorage.setItem(k, v) } catch { /* ممتلئ */ } }
}
/** إضافة عنصر (طلب/رسالة/مشترك) — مسموحة للزبائن، والخادم يدمجها ولا يمسح غيرها. */
export function sappend(k: 'raff-orders-v1' | 'raff-messages' | 'raff-newsletter', item: unknown, next: string) {
  if (mode === 'api') {
    mem[k] = next
    fetch(`${API}/append/${k}`, { method: 'POST', headers: headers(), body: JSON.stringify(item) }).catch(() => {})
  } else { try { localStorage.setItem(k, next) } catch { /* */ } }
}
/** خصم/إرجاع المخزون على الخادم مباشرة (لتفادي تعارض النسخ). */
export async function sstock(lines: { slug: string; qty: number }[], dir: 1 | -1): Promise<boolean> {
  if (mode !== 'api') return false
  try {
    const r = await fetch(API + '/stock', { method: 'POST', headers: headers(), body: JSON.stringify({ lines, dir }) })
    if (r.ok) { await fetchState(); emit(); return true }
  } catch { /* */ }
  return false
}
export async function adminLogin(password: string): Promise<'ok' | 'bad' | 'offline'> {
  try {
    const r = await fetch(API + '/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password }) })
    return r.ok ? 'ok' : 'bad'
  } catch { return 'offline' }
}

/** يضيف عنصراً لقائمة مشتركة (رسالة/مشترك) */
export function appendShared(k: 'raff-messages' | 'raff-newsletter', item: unknown) {
  let list: unknown[] = []
  try { list = JSON.parse(sget(k) || '[]') } catch { /* */ }
  sappend(k, item, JSON.stringify([...list, item]))
}

/** يجلب طلباً واحداً من الخادم (لتحديث حالته عند الزبون بعد تعديل المدير). */
export async function fetchOrder<T>(no: string): Promise<T | null> {
  if (mode !== 'api') return null
  try {
    const r = await fetch(`${API}/order/${encodeURIComponent(no)}`, { cache: 'no-store' })
    return r.ok ? ((await r.json()) as T) : null
  } catch { return null }
}
