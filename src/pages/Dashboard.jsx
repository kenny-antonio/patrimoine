import { useState } from 'react'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { useCurrency } from '../hooks/useCurrency.js'
import { getBreakdown, getTotal } from '../utils/calculs.js'
import MetricCard from '../components/MetricCard.jsx'
import ChartPrincipal from '../components/charts/ChartPrincipal.jsx'
import ChartPie from '../components/charts/ChartPie.jsx'

export default function Dashboard() {
  const { state, dispatch } = usePatrimoine()
  const { fmt, rates } = useCurrency()
  const { possessions, dateEval, dateSim } = state
  const [nMonths, setNMonths] = useState(12)

  const { total, rev, dep, epargne } = getBreakdown(possessions, dateEval, rates)
  const prev = new Date(dateEval); prev.setMonth(prev.getMonth() - 1)
  const prevTotal = getTotal(possessions, prev.toISOString().slice(0, 10), rates)
  const diff = total - prevTotal
  const pct = prevTotal ? ((diff / Math.abs(prevTotal)) * 100).toFixed(1) : 0

  const simVal = dateSim > dateEval ? getTotal(possessions, dateSim, rates) : null
  const simDiff = simVal != null ? simVal - total : null

  // Heatmap 12 mois
  const evalDate = new Date(dateEval)
  const heatCells = []
  let maxAbs = 1
  const heatVals = []
  for (let i = 11; i >= 0; i--) {
    const d = new Date(evalDate); d.setMonth(d.getMonth() - i)
    const ds = d.toISOString().slice(0, 10)
    const prv = new Date(d); prv.setMonth(prv.getMonth() - 1)
    const v = getTotal(possessions, ds, rates) - getTotal(possessions, prv.toISOString().slice(0, 10), rates)
    heatVals.push({ v, label: d.toLocaleDateString('fr-FR', { month: 'short' }) })
    if (Math.abs(v) > maxAbs) maxAbs = Math.abs(v)
  }
  heatVals.forEach(({ v, label }) => {
    const intensity = Math.min(0.9, Math.abs(v) / maxAbs)
    const bg = v >= 0 ? `rgba(45,90,61,${intensity})` : `rgba(139,37,37,${intensity})`
    const txtColor = intensity > 0.4 ? '#fff' : 'var(--text2)'
    heatCells.push({ v, label, bg, txtColor })
  })

  return (
    <div>
      <div className="metrics-grid">
        <MetricCard label="Patrimoine total" value={fmt(total)} sub={`${diff >= 0 ? '+' : ''}${fmt(Math.abs(diff))} (${Math.abs(pct)}%)`} trend={diff >= 0 ? 'up' : 'dn'} variant={total >= 0 ? 'pos' : 'neg'} />
        <MetricCard label="Revenus cumulés"  value={fmt(rev)}    sub="Flux entrants totaux" variant="pos" />
        <MetricCard label="Dépenses cumulées" value={`-${fmt(dep)}`} sub="Flux sortants totaux" variant="neg" />
        <MetricCard label="Épargne" value={fmt(epargne)} sub="Avec intérêts composés" variant="gold" />
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-head">
            <div className="card-head-title"><i className="ti ti-chart-area-line" />Évolution du patrimoine</div>
            <select value={nMonths} onChange={e => setNMonths(Number(e.target.value))} style={{ fontSize: 12, padding: '5px 10px', width: 110 }}>
              <option value={6}>6 mois</option>
              <option value={12}>12 mois</option>
              <option value={24}>24 mois</option>
              <option value={36}>3 ans</option>
            </select>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div className="chart-wrap"><ChartPrincipal nMonths={nMonths} /></div>
          </div>
          <div className="sim-bar">
            <label>Simuler au</label>
            <input type="date" value={dateSim} onChange={e => dispatch({ type: 'SET_DATE_SIM', payload: e.target.value })} style={{ fontSize: 12, padding: '5px 10px', width: 150 }} />
            {simVal != null && (
              <div className="sim-result">
                Projection : <strong>{fmt(simVal)}</strong>&nbsp;
                <span className={simDiff >= 0 ? 'pos' : 'neg'}>({simDiff >= 0 ? '+' : ''}{fmt(simDiff)})</span>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><div className="card-head-title"><i className="ti ti-chart-pie" />Répartition</div></div>
          <div style={{ padding: '16px 20px' }}>
            <div className="chart-mini-wrap"><ChartPie /></div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head"><div className="card-head-title"><i className="ti ti-calendar-stats" />Heatmap des flux mensuels</div></div>
        <div className="heatmap-grid">
          {heatCells.map((c, i) => (
            <div key={i} className="hm-cell" style={{ background: c.bg }}>
              <span className="hm-month" style={{ color: c.txtColor, opacity: .8 }}>{c.label}</span>
              <span className="hm-val" style={{ color: c.txtColor }}>{c.v >= 0 ? '+' : ''}{fmt(c.v)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
