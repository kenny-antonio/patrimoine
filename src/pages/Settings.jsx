import { useState } from 'react'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { useCurrency } from '../hooks/useCurrency.js'
import { clearState } from '../utils/storage.js'

export default function Settings() {
  const { state, dispatch } = usePatrimoine()
  const { rates, setRates } = useCurrency()
  const [nom, setNom] = useState(state.personne.nom)
  const [newCat, setNewCat] = useState('')

  function saveNom() {
    if (nom.trim()) dispatch({ type: 'SET_PERSONNE', payload: { nom: nom.trim() } })
  }

  function addCat() {
    if (!newCat.trim() || state.categories.includes(newCat.trim())) return
    dispatch({ type: 'ADD_CAT', payload: newCat.trim() })
    setNewCat('')
  }

  function handleReset() {
    if (confirm('Réinitialiser toutes les données ?')) { clearState(); dispatch({ type: 'RESET' }) }
  }

  return (
    <div className="card">
      <div className="card-head"><div className="card-head-title"><i className="ti ti-settings" />Paramètres</div></div>
      <div style={{ padding: 20, display: 'grid', gap: 20, maxWidth: 480 }}>

        <div className="frow">
          <label>Nom du possesseur</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={nom} onChange={e => setNom(e.target.value)} style={{ flex: 1 }} />
            <button className="btn btn-primary" onClick={saveNom}>Enregistrer</button>
          </div>
        </div>

        <div className="frow">
          <label>Devise principale</label>
          <select value={state.currency} onChange={e => dispatch({ type: 'SET_CURRENCY', payload: e.target.value })}>
            <option value="Ar">Ariary (Ar)</option>
            <option value="EUR">Euro (EUR)</option>
            <option value="USD">Dollar (USD)</option>
          </select>
        </div>

        <div className="frow-2">
          <div className="frow">
            <label>Taux EUR → Ar</label>
            <input type="number" value={rates.EUR} onChange={e => setRates({ EUR: Number(e.target.value) })} />
          </div>
          <div className="frow">
            <label>Taux USD → Ar</label>
            <input type="number" value={rates.USD} onChange={e => setRates({ USD: Number(e.target.value) })} />
          </div>
        </div>

        <div className="frow">
          <label>Catégories personnalisées</label>
          <div style={{ display: 'grid', gap: 6, marginBottom: 8 }}>
            {state.categories.map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', background: 'var(--surface2)', borderRadius: 'var(--radius)', fontSize: 13 }}>
                <span>{c}</span>
                <button className="btn-icon" onClick={() => dispatch({ type: 'DELETE_CAT', index: i })} style={{ width: 24, height: 24 }}><i className="ti ti-x" style={{ fontSize: 12 }} /></button>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="Nouvelle catégorie…" style={{ flex: 1 }} onKeyDown={e => e.key === 'Enter' && addCat()} />
            <button className="btn" onClick={addCat}><i className="ti ti-plus" /></button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
          <button className="btn btn-danger" onClick={handleReset}><i className="ti ti-trash" />Réinitialiser</button>
        </div>
      </div>
    </div>
  )
}
