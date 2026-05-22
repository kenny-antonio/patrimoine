export function fmtAr(n) {
  const a = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (a >= 1_000_000) return `${sign}${(a / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
  if (a >= 1_000)     return `${sign}${(a / 1_000).toFixed(0)}k`;
  return `${sign}${Math.round(a).toLocaleString('fr-FR')}`;
}

export function fmtVal(n, currency = 'Ar', rates = { EUR: 4800, USD: 4100 }) {
  const rate = currency === 'EUR' ? rates.EUR : currency === 'USD' ? rates.USD : 1;
  const v = n / rate;
  const suffix = currency === 'EUR' ? ' €' : currency === 'USD' ? ' $' : ' Ar';
  return fmtAr(v) + suffix;
}

export function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function dateInNMonths(n) {
  const d = new Date();
  d.setMonth(d.getMonth() + n);
  return d.toISOString().slice(0, 10);
}
