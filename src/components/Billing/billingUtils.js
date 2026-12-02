export const PLAN_CATALOG_DEFAULTS = [
  {
    id: 'free',
    tier: 'free',
    billingCycle: null,
    prices: { VND: 0, USD: 0 },
    popular: false
  },
  {
    id: 'pro_monthly',
    tier: 'pro',
    billingCycle: 'monthly',
    prices: { VND: 79000, USD: 3.99 },
    popular: false
  },
  {
    id: 'pro_yearly',
    tier: 'pro',
    billingCycle: 'yearly',
    prices: { VND: 699000, USD: 35.99 },
    savingsPercent: 26,
    popular: true
  },
  {
    id: 'pro_lifetime',
    tier: 'pro',
    billingCycle: 'lifetime',
    prices: { VND: 1490000, USD: 69 },
    popular: false,
    earlyBird: true
  }
]

export const formatMoney = (amount, currency = 'VND') => {
  const num = Number(amount) || 0
  if (currency === 'VND') {
    return `${Math.round(num).toLocaleString('vi-VN')} ₫`
  }
  return `$${num.toFixed(num % 1 === 0 ? 0 : 2)}`
}

export const formatCountdownParts = (targetMs, nowMs = Date.now()) => {
  const diff = Math.max(0, Number(targetMs) - Number(nowMs))
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (n) => String(n).padStart(2, '0')
  return {
    expired: diff <= 0,
    days,
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds)
  }
}

export const roundPriceForCurrency = (amount, currency) => {
  const val = Math.max(0, Number(amount) || 0)
  if (currency === 'VND') return Math.round(val)
  return Math.round(val * 100) / 100
}
