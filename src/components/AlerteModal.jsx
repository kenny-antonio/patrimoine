import { useState } from 'react'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'

export default function AlerteModal({ onClose }) {
  const { dispatch } = usePatrimoine()
  const [form, setForm] = useState({ type: 'warn', titre: '', message: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  function handleSave() {
    if (!form.titre.trim()) return alert('Titre requis')
    dispatch({ type: 'ADD_ALERTE', payload: { ...form, actif: true } })
    onClose()
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">
          Nouvelle alerte
          <button className="btn-icon" onClick={onClose}><i className="ti ti-x" /></button>
        </div>
        <div className="frow"><label>Titre</label><input value={form.titre} onChange={e => set('titre', e.target.value)} placeholder="Ex: Budget dépassé" /></div>
        <div className="frow"><label>Message</label><input value={form.message} onChange={e => set('message', e.target.value)} placeholder="Description…" /></div>
        <div className="frow">
          <label>Type</label>
          <select value={form.type} onChange={e => set('type', e.target.value)}>
            <option value="warn">Avertissement</option>
            <option value="good">Succès</option>
            <option value="info">Information</option>
          </select>
        </div>
        <div className="macts">
          <button className="btn" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={handleSave}>Enregistrer</button>
        </div>
      </div>
    </div>
  )
}
