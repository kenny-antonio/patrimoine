import { useState } from 'react'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { todayStr } from '../utils/format.js'

export default function ObjectifModal({ onClose }) {
  const { dispatch } = usePatrimoine()
  const [form, setForm] = useState({ titre: '', cible: '', type: 'total', echeance: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  function handleSave() {
    if (!form.titre.trim() || !form.cible || !form.echeance) return alert('Tous les champs sont requis')
    dispatch({ type: 'ADD_OBJECTIF', payload: { ...form, cible: Number(form.cible) } })
    onClose()
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">
          Nouvel objectif
          <button className="btn-icon" onClick={onClose}><i className="ti ti-x" /></button>
        </div>
        <div className="frow"><label>Titre</label><input value={form.titre} onChange={e => set('titre', e.target.value)} placeholder="Ex: Épargne 5M Ar" /></div>
        <div className="frow"><label>Montant cible (Ar)</label><input type="number" value={form.cible} onChange={e => set('cible', e.target.value)} placeholder="5000000" /></div>
        <div className="frow">
          <label>Type de mesure</label>
          <select value={form.type} onChange={e => set('type', e.target.value)}>
            <option value="total">Patrimoine total</option>
            <option value="Argent">Épargne</option>
            <option value="BienMateriel">Biens matériels</option>
            <option value="FluxPositif">Revenus cumulés</option>
          </select>
        </div>
        <div className="frow"><label>Échéance</label><input type="date" value={form.echeance} onChange={e => set('echeance', e.target.value)} /></div>
        <div className="macts">
          <button className="btn" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={handleSave}>Enregistrer</button>
        </div>
      </div>
    </div>
  )
}
