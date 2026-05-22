import { useState } from 'react'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { useCurrency } from '../hooks/useCurrency.js'
import { getValeur } from '../utils/calculs.js'
import ChartScenarios from '../components/charts/ChartScenarios.jsx'

const SCENARIOS = [
  { id: 0, name: 'Situation actuelle', desc: 'Aucune modification',         color: '#2D5A3D', mod: null },
  { id: 1, name: 'Revenu +20%',        desc: 'Augmentation de tous les revenus', color: '#1A3D6B', mod: { type: 'FluxPositif', factor: 1.2 } },
  { id: 2, name: 'Dépenses -15%',      desc: 'Réduction des charges',       color: '#B8860B', mod: { type: 'FluxNegatif', factor: 0.85 } },
]

function getTotalSc(possessions, dateStr, rates, sc) {
  return possessions.reduce((s, p) => {
    if (sc?.mod && p.type === sc.mod.type) return s + getValeur({ ...p, valeur: p.valeur * sc.mod.factor }, dateStr, rates)
    return s + getValeur(p, dateStr, rates)
  }, 0)
}

export default function Scenarios() {
  const { state } = usePatrimoine()
  const { fmt, rates } = useCurrency()
  const [active, setActive] = useState(0)
  const { possessions, dateEval } = state

  return (
    <div>
      <div className="card">
        <div className="card-head"><div className="card-head-title"><i className="ti ti-chart-arrows" />Comparaison de scénarios</div></div>
        <div className="scenario-cards">
          {SCENARIOS.map(sc => {
            const v = getTotalSc(possessions, dateEval, rates, sc)
            return (
              <div key={sc.id} className={`sc-card${active === sc.id ? ' active' : ''}`} onClick={() => setActive(sc.id)}>
                <div className="sc-name">{sc.name}</div>
                <div className="sc-desc">{sc.desc}</div>
                <div className="sc-val" style={{ color: sc.color }}>{fmt(v)}</div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="card">
        <div className="card-head"><div className="card-head-title"><i className="ti ti-chart-line" />Projection comparée sur 24 mois</div></div>
        <div style={{ padding: '16px 20px' }}><div style={{ height: 280, position: 'relative' }}><ChartScenarios active={active} /></div></div>
      </div>
    </div>
  )
}
