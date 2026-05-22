import { useCurrency } from '../hooks/useCurrency.js'
import { getValeur, toAr } from '../utils/calculs.js'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'

const BADGES = {
  BienMateriel: { cls: 'b-bien', label: 'Bien' },
  FluxPositif:  { cls: 'b-fp',   label: 'Revenu' },
  FluxNegatif:  { cls: 'b-fn',   label: 'Dépense' },
  Argent:       { cls: 'b-ar',   label: 'Argent' },
}

const BAR_COLORS = {
  BienMateriel: '#1A3D6B',
  FluxPositif:  '#2D5A3D',
  FluxNegatif:  '#8B2525',
  Argent:       '#B8860B',
}

export default function PossessionRow({ possession, index, maxVal, onEdit, onDelete, onClick }) {
  const { state } = usePatrimoine()
  const { fmt, rates } = useCurrency()
  const { type, libelle, valeur, dateDebut, cat, devise } = possession
  const va = getValeur(possession, state.dateEval, rates)
  const valAr = toAr(Math.abs(valeur), devise || 'Ar', rates)
  const isFlux = type === 'FluxPositif' || type === 'FluxNegatif'
  const initDisp = isFlux ? fmt(valAr) + '/m' : fmt(valAr)
  const barW = Math.round(Math.abs(va) / maxVal * 100)
  const vaColor = va < 0 ? 'var(--danger)' : va > 0 ? 'var(--accent)' : 'var(--text3)'
  const badge = BADGES[type] || BADGES.BienMateriel

  return (
    <div className="prow" onClick={onClick}>
      <span className="lib">{libelle}</span>
      <span><span className={`badge ${badge.cls}`}>{badge.label}</span></span>
      <span className="ar" style={{ color: 'var(--text2)' }}>{initDisp}</span>
      <span className="ar" style={{ fontWeight: 500, color: vaColor }}>{fmt(va)}</span>
      <span>
        <div className="pbar-wrap">
          <div className="pbar" style={{ width: `${barW}%`, background: BAR_COLORS[type] }} />
        </div>
      </span>
      <span><span style={{ fontSize: 11, color: 'var(--text3)' }}>{cat || '—'}</span></span>
      <span className="row-acts" onClick={e => e.stopPropagation()}>
        <button className="btn-icon" onClick={() => onEdit(index)} title="Modifier">
          <i className="ti ti-edit" />
        </button>
        <button className="btn-icon" onClick={() => onDelete(index)} title="Supprimer">
          <i className="ti ti-trash" />
        </button>
      </span>
    </div>
  )
}
