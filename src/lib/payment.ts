// Simulated payment rules, same as the Baghdad Cinema demo (Luhn, Visa 4, Mastercard 51-55/2221-2720, card ending 0002 declined).

export type CardBrand = 'visa' | 'mastercard'
export type PayMethod = CardBrand | 'zaincash'

export interface CardInput { number: string; name: string; expiry: string; cvv: string }
export interface ZainCashInput { phone: string; otp: string }
export type PaymentError = 'cardNumber' | 'cardBrand' | 'cardName' | 'cardExpiry' | 'cardCvv' | 'zainPhone' | 'zainOtp'

export const digitsOnly = (s: string) => s.replace(/\D/g, '')

export function luhn(number: string): boolean {
  const d = digitsOnly(number)
  if (d.length < 12 || d.length > 19) return false
  let sum = 0
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i])
    if (i % 2 === 1) { n *= 2; if (n > 9) n -= 9 }
    sum += n
  }
  return sum % 10 === 0
}

/** Visa starts with 4; Mastercard 51–55 or 2221–2720. */
export function cardBrand(number: string): CardBrand | null {
  const d = digitsOnly(number)
  if (d.startsWith('4')) return 'visa'
  const two = Number(d.slice(0, 2))
  const four = Number(d.slice(0, 4))
  if ((two >= 51 && two <= 55) || (d.length >= 4 && four >= 2221 && four <= 2720)) return 'mastercard'
  return null
}

/** "MM/YY" still valid this month or later. */
export function expiryValid(expiry: string, now = new Date()): boolean {
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(expiry.trim())
  if (!m) return false
  const month = Number(m[1]), year = 2000 + Number(m[2])
  if (month < 1 || month > 12) return false
  return year > now.getUTCFullYear() || (year === now.getUTCFullYear() && month >= now.getUTCMonth() + 1)
}

export function validateCard(card: CardInput, method: CardBrand, now = new Date()): PaymentError[] {
  const errors: PaymentError[] = []
  const brand = cardBrand(card.number)
  if (!luhn(card.number)) errors.push('cardNumber')
  else if (brand !== method) errors.push('cardBrand')
  if (card.name.trim().length < 2) errors.push('cardName')
  if (!expiryValid(card.expiry, now)) errors.push('cardExpiry')
  if (!/^\d{3}$/.test(card.cvv)) errors.push('cardCvv')
  return errors
}

export function validateZainCash(input: ZainCashInput): PaymentError[] {
  const errors: PaymentError[] = []
  if (!/^07\d{9}$/.test(digitsOnly(input.phone))) errors.push('zainPhone')
  if (!/^\d{6}$/.test(input.otp)) errors.push('zainOtp')
  return errors
}

/** Test rule: a card ending 0002 is declined; any other valid input is approved. */
export const isDeclinedCard = (number: string) => digitsOnly(number).endsWith('0002')

export const last4 = (number: string) => digitsOnly(number).slice(-4)

/** "4242 4242 4242 4242" grouping for the form and the card preview. */
export const groupCardNumber = (number: string) => digitsOnly(number).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')

/** تجربة دفع وهمية: بعد 1.5 ثانية توافق أو ترفض. لا يُخزَّن إلا نوع البطاقة وآخر 4 أرقام. */
export function simulatePayment(number?: string): Promise<{ ok: boolean; ref: string }> {
  return new Promise((res) =>
    setTimeout(() => res({
      ok: !(number && isDeclinedCard(number)),
      ref: 'SIM-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
    }), 1500))
}
