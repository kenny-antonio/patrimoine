import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { useCurrency } from '../hooks/useCurrency.js'
import { getValeur, getTotal } from '../utils/calculs.js'
import MetricCard from '../components/MetricCard.jsx'
import ChartCashflow from '../components/charts/ChartCashflow.jsx'

export default function Cashflow() {
  const { state } = usePatrimoine()
  const { fmt, rates } = useCurrency()
  const { possessions, dateEval } = state
  const evalDate = new Date(dateEval)

  let totalRev = 0, totalDep = 0
  const rows = []
  let cumul = getTotal(possessions, dateEval, rates)

  for (let i = 0; i < 12; i++) {
    const d = new Date(evalDate); d.setMonth(d.getMonth() + i + 1)
    const dp = new Date(d); dp.setMonth(dp.getMonth() - 1)
    let rev = 0, dep = 0
    possessions.forEach(p => {
      if (p.type === 'FluxPositif') rev += Math.max(0, getValeur(p, d.toISOString().slice(0,10), rates) - getValeur(p, dp.toISOString().slice(0,10), rates))
      if (p.type === 'FluxNegatif') dep += Math.max(0, Math.abs(getValeur(p, d.toISOString().slice(0,10), rates)) - Math.abs(getValeur(p, dp.toISOString().slice(0,10), rates)))
    })
    const net = rev - dep; cumul += net
    totalRev += rev; totalDep += dep
    rows.push({ label: d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }), rev, dep, net, cumul })
  }

  const proj12 = getTotal(possessions, new Date(evalDate.getFullYear(), evalDate.getMonth() + 12, 1).toISOString().slice(0,10), rates)

  return (
    <div>
      <div className="metrics-grid">
        <MetricCard label="Revenus mensuels moy." value={fmt(totalRev / 12)} variant="pos" />
        <MetricCard label="Dépenses mensuelles moy." value={`-${fmt(totalDep / 12)}`} variant="neg" />
        <MetricCard label="Cash flow net mensuel" value={fmt((totalRev - totalDep) / 12)} variant={totalRev > totalDep ? 'pos' : 'neg'} />
        <MetricCard label="Projection 12 mois" value={fmt(proj12)} variant="gold" />
      </div>

      <div className="card">
        <div className="card-head"><div className="card-head-title"><i className="ti ti-arrows-exchange" />Prévision — 12 prochains mois</div></div>
        <div style={{ padding: '16px 20px' }}><div style={{ height: 240, position: 'relative' }}><ChartCashflow /></div></div>
      </div>

      <div className="card">
        <div className="card-head"><div className="card-head-title"><i className="ti ti-table" />Détail mensuel</div></div>
        <div style={{ overflowX: 'auto' }}>
          <table className="cashflow-table">
            <thead><tr><th>Mois</th><th>Revenus</th><th>Dépenses</th><th>Net</th><th>Cumulé</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>{r.label}</td>
                  <td style={{ color: 'var(--accent)' }}>{fmt(r.rev)}</td>
                  <td style={{ color: 'var(--danger)' }}>-{fmt(r.dep)}</td>
                  <td style={{ fontWeight: 500, color: r.net >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{r.net >= 0 ? '+' : ''}{fmt(r.net)}</td>
                  <td style={{ fontWeight: 500 }}>{fmt(r.cumul)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
