import { useState } from 'react'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { useCurrency } from '../hooks/useCurrency.js'
import { getValeur } from '../utils/calculs.js'
import PossessionRow from '../components/PossessionRow.jsx'
import PossessionModal from '../components/PossessionModal.jsx'
import DetailModal from '../components/DetailModal.jsx'

export default function Possessions() {
  const { state, dispatch } = usePatrimoine()
  const { rates } = useCurrency()
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [sortKey, setSortKey] = useState('libelle')
  const [modalIdx, setModalIdx] = useState(undefined)  // undefined=closed, null=new, n=edit
  const [detailIdx, setDetailIdx] = useState(null)
  const { currency, setCurrency } = useCurrency()

  const filtered = state.possessions
    .map((p, i) => ({ ...p, _i: i, _va: getValeur(p, state.dateEval, rates) }))
    .filter(p => {
      if (filterType && p.type !== filterType) return false
      if (filterCat  && p.cat  !== filterCat)  return false
      if (search && !p.libelle.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    .sort((a, b) => {
      if (sortKey === 'valeur')   return Math.abs(b.valeur) - Math.abs(a.valeur)
      if (sortKey === 'actuelle') return Math.abs(b._va) - Math.abs(a._va)
      if (sortKey === 'date')     return new Date(a.dateDebut) - new Date(b.dateDebut)
      return a.libelle.localeCompare(b.libelle)
    })

  const maxVal = filtered.reduce((m, p) => Math.max(m, Math.abs(p._va)), 1)

  function handleSave(p, idx) {
    if (idx != null) dispatch({ type: 'UPDATE_POSSESSION', index: idx, payload: p })
    else dispatch({ type: 'ADD_POSSESSION', payload: p })
  }

  function handleDelete(i) {
    if (confirm(`Supprimer "${state.possessions[i].libelle}" ?`))
      dispatch({ type: 'DELETE_POSSESSION', index: i })
  }

  return (
    <div>
      <div className="card">
        <div className="card-head">
          <div className="card-head-title"><i className="ti ti-briefcase" />Toutes les possessions</div>
          <button className="btn btn-primary" onClick={() => setModalIdx(null)}><i className="ti ti-plus" />Ajouter</button>
        </div>

        <div className="currency-bar">
          <span style={{ fontSize: 12, color: 'var(--text2)' }}>Afficher en</span>
          {['Ar', 'EUR', 'USD'].map(c => (
            <button key={c} className={`currency-btn${currency === c ? ' active' : ''}`} onClick={() => setCurrency(c)}>{c}</button>
          ))}
        </div>

        <div className="table-toolbar">
          <div className="search-box">
            <i className="ti ti-search" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher…" />
          </div>
          <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ fontSize: 12, padding: '6px 10px' }}>
            <option value="">Tous les types</option>
            <option value="BienMateriel">Biens matériels</option>
            <option value="FluxPositif">Revenus</option>
            <option value="FluxNegatif">Dépenses</option>
            <option value="Argent">Argent</option>
          </select>
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ fontSize: 12, padding: '6px 10px' }}>
            <option value="">Toutes catégories</option>
            {state.categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sortKey} onChange={e => setSortKey(e.target.value)} style={{ fontSize: 12, padding: '6px 10px' }}>
            <option value="libelle">Trier par nom</option>
            <option value="valeur">Trier par valeur</option>
            <option value="actuelle">Trier par valeur actuelle</option>
            <option value="date">Trier par date</option>
          </select>
        </div>

        <div className="col-hdr">
          <span>Libellé</span><span>Type</span>
          <span className="ar">Valeur initiale</span>
          <span className="ar">Valeur actuelle</span>
          <span>Part</span><span>Catégorie</span><span></span>
        </div>

        {filtered.length === 0
          ? <div className="empty"><i className="ti ti-inbox" />Aucune possession trouvée.</div>
          : filtered.map(p => (
            <PossessionRow
              key={p._i}
              possession={p}
              index={p._i}
              maxVal={maxVal}
              onEdit={i => setModalIdx(i)}
              onDelete={handleDelete}
              onClick={() => setDetailIdx(p._i)}
            />
          ))
        }
      </div>

      {modalIdx !== undefined && (
        <PossessionModal index={modalIdx} onClose={() => setModalIdx(undefined)} onSave={handleSave} />
      )}
      {detailIdx !== null && (
        <DetailModal index={detailIdx} onClose={() => setDetailIdx(null)} onEdit={i => { setDetailIdx(null); setModalIdx(i) }} />
      )}
    </div>
  )
}
