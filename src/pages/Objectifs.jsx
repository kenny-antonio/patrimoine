import { useState } from 'react'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { useCurrency } from '../hooks/useCurrency.js'
import { getValeur, getTotal } from '../utils/calculs.js'
import ObjectifModal from '../components/ObjectifModal.jsx'

export default function Objectifs() {
  const { state, dispatch } = usePatrimoine()
  const { fmt, rates } = useCurrency()
  const [showModal, setShowModal] = useState(false)
  const { possessions, objectifs, dateEval } = state

  function getCurrent(o) {
    if (o.type === 'total') return getTotal(possessions, dateEval, rates)
    return possessions.filter(p => p.type === o.type).reduce((s, p) => s + getValeur(p, dateEval, rates), 0)
  }

  return (
    <div>
      <div className="card">
        <div className="card-head">
          <div className="card-head-title"><i className="ti ti-target" />Objectifs financiers</div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><i className="ti ti-plus" />Nouvel objectif</button>
        </div>
        <div className="obj-list">
          {objectifs.length === 0
            ? <div style={{ padding: 20, color: 'var(--text3)', textAlign: 'center' }}>Aucun objectif défini.</div>
            : objectifs.map((o, i) => {
              const curr = getCurrent(o)
              const pct = Math.min(100, Math.round(curr / o.cible * 100))
              const restant = Math.max(0, o.cible - curr)
              return (
                <div key={i} className="obj-item">
                  <div className="obj-head">
                    <div className="obj-title">{o.titre}</div>
                    <div className="obj-pct">{pct}%</div>
                  </div>
                  <div className="obj-bar-wrap">
                    <div className="obj-bar" style={{ width: `${pct}%`, background: pct >= 100 ? 'var(--gold)' : 'var(--accent)' }} />
                  </div>
                  <div className="obj-meta">
                    <span>{fmt(curr)} / {fmt(o.cible)}</span>
                    <span>{restant > 0 ? `Reste ${fmt(restant)}` : '✓ Atteint'} — {new Date(o.echeance).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                    <button className="btn-icon" onClick={() => dispatch({ type: 'DELETE_OBJECTIF', index: i })} title="Supprimer"><i className="ti ti-trash" /></button>
                  </div>
                </div>
              )
            })
          }
        </div>
      </div>
      {showModal && <ObjectifModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
