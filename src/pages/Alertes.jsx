import { useState } from 'react'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { useScore } from '../hooks/useScore.js'
import AlerteModal from '../components/AlerteModal.jsx'

export default function Alertes() {
  const { state, dispatch } = usePatrimoine()
  const { score, alerts: autoAlerts } = useScore()
  const [showModal, setShowModal] = useState(false)
  const allAlerts = [...autoAlerts, ...state.alertes]

  const iconMap = { warn: 'ti-alert-triangle', good: 'ti-check', info: 'ti-info-circle' }

  return (
    <div>
      <div className="card">
        <div className="card-head">
          <div className="card-head-title"><i className="ti ti-bell" />Alertes & notifications</div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><i className="ti ti-plus" />Nouvelle règle</button>
        </div>
        <div className="alerts-list">
          {allAlerts.length === 0
            ? <div style={{ padding: 20, color: 'var(--text3)', textAlign: 'center' }}>Aucune alerte active.</div>
            : allAlerts.map((a, i) => (
              <div key={i} className={`alert-item alert-${a.type}`}>
                <i className={`ti ${iconMap[a.type] || 'ti-info-circle'}`} />
                <div className="alert-text">
                  <div className="at">{a.titre}</div>
                  <div className="as">{a.message}</div>
                </div>
                {i >= autoAlerts.length && (
                  <button className="btn-icon" onClick={() => dispatch({ type: 'DELETE_ALERTE', index: i - autoAlerts.length })} style={{ marginLeft: 'auto' }}>
                    <i className="ti ti-x" />
                  </button>
                )}
              </div>
            ))
          }
        </div>
      </div>

      <div className="card">
        <div className="card-head"><div className="card-head-title"><i className="ti ti-activity" />Score de santé financière</div></div>
        <div className="score-ring">
          <div className="score-val">{score.score}</div>
          <div className="score-lbl">{score.label} — Score / 100</div>
        </div>
        <div className="score-items">
          {score.items.map((it, i) => (
            <div key={i} className={`score-item ${it.cls}`}>
              <div className="si-label"><i className={`ti ${it.icon}`} style={{ fontSize: 15 }} />{it.label}</div>
              <div className="si-val">{it.val}</div>
            </div>
          ))}
        </div>
      </div>

      {showModal && <AlerteModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
