// Convertit une valeur dans la devise de stockage (Ar)
export function toAr(valeur, devise, rates) {
  const rate = devise === 'EUR' ? rates.EUR : devise === 'USD' ? rates.USD : 1;
  return valeur * rate;
}

// Calcule la valeur d'une possession à une date donnée
export function getValeur(p, dateStr, rates = { EUR: 4800, USD: 4100 }) {
  const date = new Date(dateStr);
  const debut = new Date(p.dateDebut);
  if (date < debut) return 0;

  const fin = p.dateFin ? new Date(p.dateFin) : null;
  const eff = fin && date > fin ? fin : date;
  const valAr = toAr(Math.abs(p.valeur), p.devise || 'Ar', rates);

  if (p.type === 'BienMateriel') {
    const taux = p.taux || 0;
    const ans = (eff - debut) / (1000 * 60 * 60 * 24 * 365.25);
    return Math.max(0, valAr - valAr * (ans * taux / 100));
  }

  if (p.type === 'Argent') {
    const txInteret = p.txInteret || 0;
    const ans = (eff - debut) / (1000 * 60 * 60 * 24 * 365.25);
    if (txInteret > 0) return valAr * Math.pow(1 + txInteret / 100, ans);
    const taux = p.taux || 0;
    return Math.max(0, valAr - valAr * (ans * taux / 100));
  }

  if (p.type === 'FluxPositif' || p.type === 'FluxNegatif') {
    const montant = valAr;
    const jourJ = p.jour || 1;
    let count = 0;
    let cur = new Date(debut.getFullYear(), debut.getMonth(), 1);
    while (cur <= eff) {
      const payDay = new Date(cur.getFullYear(), cur.getMonth(), jourJ);
      if (payDay >= debut && payDay <= eff) count++;
      cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
    }
    const sign = p.type === 'FluxPositif' ? 1 : -1;
    return sign * montant * count;
  }

  return toAr(p.valeur, p.devise || 'Ar', rates);
}

// Total du patrimoine à une date
export function getTotal(possessions, dateStr, rates) {
  return possessions.reduce((sum, p) => sum + getValeur(p, dateStr, rates), 0);
}

// Décomposition par type à une date
export function getBreakdown(possessions, dateStr, rates) {
  let total = 0, rev = 0, dep = 0, epargne = 0, biens = 0;
  possessions.forEach(p => {
    const v = getValeur(p, dateStr, rates);
    total += v;
    if (p.type === 'FluxPositif') rev += v;
    if (p.type === 'FluxNegatif') dep += Math.abs(v);
    if (p.type === 'Argent') epargne += v;
    if (p.type === 'BienMateriel') biens += v;
  });
  return { total, rev, dep, epargne, biens };
}

// Score de santé financière /100
export function calcScore(possessions, dateStr, rates, fmtVal, currency) {
  const { total, rev, dep, epargne } = getBreakdown(possessions, dateStr, rates);
  const ratioDepRev = rev > 0 ? dep / rev : 1;
  const diversif = new Set(possessions.map(p => p.type)).size;
  let score = 0;
  const items = [];

  const s1 = ratioDepRev <= 0.3 ? 25 : ratioDepRev <= 0.5 ? 18 : ratioDepRev <= 0.7 ? 10 : 3;
  score += s1;
  items.push({ label: 'Ratio dépenses/revenus', val: Math.round(ratioDepRev * 100) + '%', cls: s1 >= 18 ? 'good' : s1 >= 10 ? 'mid' : 'bad', icon: 'ti-arrows-exchange' });

  const s2 = epargne > 5_000_000 ? 25 : epargne > 2_000_000 ? 18 : epargne > 500_000 ? 10 : 3;
  score += s2;
  items.push({ label: 'Niveau d\'épargne', val: fmtVal(epargne, currency, rates), cls: s2 >= 18 ? 'good' : s2 >= 10 ? 'mid' : 'bad', icon: 'ti-piggy-bank' });

  const s3 = diversif >= 4 ? 25 : diversif >= 3 ? 18 : diversif >= 2 ? 12 : 5;
  score += s3;
  items.push({ label: 'Diversification', val: diversif + ' types', cls: s3 >= 18 ? 'good' : s3 >= 12 ? 'mid' : 'bad', icon: 'ti-chart-pie' });

  const s4 = total > 10_000_000 ? 25 : total > 3_000_000 ? 18 : total > 0 ? 10 : 0;
  score += s4;
  items.push({ label: 'Patrimoine net', val: fmtVal(total, currency, rates), cls: s4 >= 18 ? 'good' : s4 >= 10 ? 'mid' : 'bad', icon: 'ti-wallet' });

  const label = score >= 75 ? 'Excellente santé' : score >= 50 ? 'Bonne santé' : score >= 30 ? 'À améliorer' : 'Préoccupant';
  return { score, items, label };
}

// Génère des alertes automatiques
export function generateAlerts(possessions, dateStr, rates, fmtVal, currency) {
  const { rev, dep } = getBreakdown(possessions, dateStr, rates);
  const epargne = possessions.filter(p => p.type === 'Argent').reduce((s, p) => s + getValeur(p, dateStr, rates), 0);
  const alerts = [];
  if (rev > 0 && dep / rev > 0.5)
    alerts.push({ type: 'warn', titre: 'Dépenses élevées', message: `Les dépenses représentent ${Math.round(dep / rev * 100)}% des revenus.` });
  if (epargne < 500_000)
    alerts.push({ type: 'warn', titre: 'Épargne faible', message: 'Le niveau d\'épargne est inférieur à 500k Ar.' });
  if (rev > dep)
    alerts.push({ type: 'good', titre: 'Cash flow positif', message: `Excédent de ${fmtVal(rev - dep, currency, rates)} ce mois.` });
  return alerts;
}
