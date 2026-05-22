import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { useCurrency } from '../hooks/useCurrency.js'
import { getValeur, toAr } from '../utils/calculs.js'

const BADGES = {
  BienMateriel: { cls: 'b-bien', label: 'Bien' },
  FluxPositif:  { cls: 'b-fp',   label: 'Revenu' },
  FluxNegatif:  { cls: 'b-fn',   label: 'Dépense' },
  Argent:       { cls: 'b-ar',   label: 'Argent' },
}

export default function DetailModal({ index, onClose, onEdit }) {
  const { state } = usePatrimoine()
  const { fmt, rates } = useCurrency()
  const p = state.possessions[index]
  const d = state.dateEval
  const va = getValeur(p, d, rates)
  const badge = BADGES[p.type]
  const isFlux = p.type === 'FluxPositif' || p.type === 'FluxNegatif'

  const histRows = []
  for (let m = 11; m >= 0; m--) {
    const dt = new Date(d); dt.setMonth(dt.getMonth() - m)
    const ds = dt.toISOString().slice(0, 10)
    const prev = new Date(dt); prev.setMonth(prev.getMonth() - 1)
    const v = getValeur(p, ds, rates)
    const vp = getValeur(p, prev.toISOString().slice(0, 10), rates)
    const diff = v - vp
    histRows.push({ label: dt.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }), v, diff })
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: 520 }}>
        <div className="modal-title">
          <span>{p.libelle} &nbsp;<span className={`badge ${badge.cls}`}>{badge.label}</span></span>
          <button className="btn-icon" onClick={onClose}><i className="ti ti-x" /></button>
        </div>

        <div className="detail-grid">
          <div className="detail-kv"><div className="dk">Valeur initiale</div><div className="dv">{fmt(toAr(Math.abs(p.valeur), p.devise || 'Ar', rates))}</div></div>
          <div className="detail-kv"><div className="dk">Valeur actuelle</div><div className="dv" style={{ color: va >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{fmt(va)}</div></div>
          <div className="detail-kv"><div className="dk">Date de début</div><div className="dv">{new Date(p.dateDebut).toLocaleDateString('fr-FR')}</div></div>
          <div className="detail-kv"><div className="dk">Catégorie</div><div className="dv">{p.cat || '—'}</div></div>
          {p.taux > 0 && <div className="detail-kv"><div className="dk">Amortissement</div><div className="dv">{p.taux}%/an</div></div>}
          {p.txInteret > 0 && <div className="detail-kv"><div className="dk">Intérêt composé</div><div className="dv" style={{ color: 'var(--accent)' }}>{p.txInteret}%/an</div></div>}
          {isFlux && <div className="detail-kv"><div className="dk">Versement</div><div className="dv">Jour {p.jour} du mois</div></div>}
          <div className="detail-kv"><div className="dk">Devise</div><div className="dv">{p.devise || 'Ar'}</div></div>
        </div>

        <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 10 }}>
          Historique 12 derniers mois
        </div>
        <table className="hist-table">
          <thead><tr><th>Mois</th><th>Valeur</th><th>Variation</th></tr></thead>
          <tbody>
            {histRows.map((row, i) => (
              <tr key={i}>
                <td>{row.label}</td>
                <td style={{ fontWeight: 500, color: row.v >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{fmt(row.v)}</td>
                <td style={{ fontSize: 12, color: row.diff >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{row.diff >= 0 ? '+' : ''}{fmt(row.diff)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="macts">
          <button className="btn" onClick={onClose}>Fermer</button>
          <button className="btn btn-primary" onClick={() => { onClose(); onEdit(index) }}>Modifier</button>
        </div>
      </div>
    </div>
  )
}
