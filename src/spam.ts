// 문의 스팸 점수(규칙 기반, 외부 호출 없음). 점수 >= SPAM_QUARANTINE 이면 status='spam'으로 격리(알림 없음, 관리자 화면에서 복구 가능).
// 폼 유형 값이 선택지 밖이면 봇으로 보고 저장하지 않는다(invalid_type).

export const ALLOWED_INQUIRY_TYPES = new Set(['파일럿 참여', '제품 데모', '파트너십', '기타'])
export const LEGACY_INQUIRY_TYPES = new Set(['product', 'solution', 'support', 'partnership', 'etc']) // 구 폼 코드값(재채점 때만 허용)
export const SPAM_QUARANTINE = 4

export interface SpamInput {
  name: string
  email: string
  phone: string
  company: string
  inquiry_type: string
  message: string
  country?: string // CF-IPCountry
}
export interface SpamResult { score: number; reasons: string[] }

const FREE_MAIL = new Set(['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'mail.com', 'aol.com', 'rambler.ru', 'mail.ru', 'yandex.ru', 't-online.de', 'earthlink.net', 'protonmail.com', 'icloud.com'])
const PHRASES = /\b(reach(ing)? out|contact form|dog harness|backpacks?|sling bags?|wholesale|free shipping|shop now|SEO|1st page|first page of google|posture|limited[- ]time|special offer|dear sir\/madam|i hope this (email|message|note) finds you well|if i were a customer|your (web)?site has great potential)\b/i
const FOREIGN_SCRIPT = /[Ѐ-ӿͰ-ϿႠ-ჿ԰-֏؀-ۿ֐-׿฀-๿]/ // 키릴·그리스·조지아·아르메니아·아랍·히브리·태국
const URL_RE = /(https?:\/\/|www\.)\S+/gi

export function scoreSpam(i: SpamInput, opts: { legacyTypesOk?: boolean } = {}): SpamResult {
  const reasons: string[] = []
  let score = 0
  const add = (n: number, r: string) => { score += n; reasons.push(r) }
  const text = `${i.message}\n${i.name}\n${i.company}`
  const hangul = /[가-힣]/.test(text)
  const company = (i.company || '').trim()
  const name = (i.name || '').trim()

  const typeOk = ALLOWED_INQUIRY_TYPES.has(i.inquiry_type) || (opts.legacyTypesOk === true && LEGACY_INQUIRY_TYPES.has(i.inquiry_type))
  if (!typeOk) add(5, 'invalid_type')
  if (!hangul) add(2, 'no_hangul')
  const urls = (i.message.match(URL_RE) || []).length
  if (urls >= 1) add(2, 'url')
  if (urls >= 3) add(2, 'many_urls')
  if (/<\/?[a-z][^>]*>/i.test(i.message)) add(3, 'html')
  if (FOREIGN_SCRIPT.test(i.message)) add(2, 'foreign_script')
  if (company.toLowerCase() === 'google') add(2, 'company_google')
  if (/^[A-Za-z][A-Za-z'-]*$/.test(name) && company.split(/\s+/).length === 2 && company.toLowerCase().split(/\s+/).includes(name.toLowerCase())) add(2, 'name_company_swap')
  if (PHRASES.test(i.message)) add(2, 'phrase')
  const digits = (i.phone || '').replace(/\D/g, '')
  if (digits && !/^0\d{8,10}$/.test(digits) && !/^82\d{8,10}$/.test(digits)) add(1, 'foreign_phone')
  if (i.country && i.country !== 'KR' && !hangul) add(1, 'geo')
  const dom = (i.email.split('@')[1] || '').toLowerCase()
  if (!hangul && FREE_MAIL.has(dom)) add(1, 'freemail_no_hangul')
  if (!hangul && i.message.trim().length < 40) add(1, 'short')
  return { score, reasons }
}

export function isSpamScore(score: number): boolean { return score >= SPAM_QUARANTINE }

// 저장된 문의(message 앞에 "[회사] xxx\n\n" 가 붙어 있음)를 다시 채점할 때 쓴다.
export function splitStoredMessage(message: string): { company: string; body: string } {
  const m = message.match(/^\[회사\] (.*?)\n\n([\s\S]*)$/)
  return m ? { company: m[1], body: m[2] } : { company: '', body: message }
}
