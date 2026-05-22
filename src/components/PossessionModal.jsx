import { useState, useEffect } from 'react'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { todayStr } from '../utils/format.js'

const EMPTY = {
  type: 'BienMateriel', libelle: '', valeur: '', dateDebut: todayStr(),
  dateFin: '', taux: '', jour: 1, txInteret: '', cat: '', devise: 'Ar'
}

export default function PossessionModal({ index, onClose, onSave }) {
  const { state } = usePatrimoine()
  const editing = index != null ? state.possessions[index] : null
  const [form, setForm] = useState(editing
    ? { ...editing, valeur: Math.abs(editing.valeur), dateFin: editing.dateFin || '', taux: editing.taux || '', txInteret: editing.txInteret || '' }
    : EMPTY)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const isFlux = form.type === 'FluxPositif' || form.type === 'FluxNegatif'
  const isArgent = form.type === 'Argent'

  function handleSave() {
    if (!form.libelle.trim() || !form.dateDebut) return alert('Libellé et date requis')
    const p = {
      ...form,
      valeur: form.type === 'FluxNegatif' ? -Math.abs(Number(form.valeur)) : Number(form.valeur),
      taux: Number(form.taux) || 0,
      jour: Number(form.jour) || 1,
      txInteret: Number(form.txInteret) || null,
      dateFin: form.dateFin || null,
    }
    onSave(p, index)
    onClose()
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">
          {editing ? 'Modifier' : 'Nouvelle possession'}
          <button className="btn-icon" onClick={onClose}><i className="ti ti-x" /></button>
        </div>

        <div className="frow">
          <label>Type</label>
          <select value={form.type} onChange={e => set('type', e.target.value)}>
            <option value="BienMateriel">Bien matériel</option>
            <option value="FluxPositif">Flux entrant — revenu</option>
            <option value="FluxNegatif">Flux sortant — dépense</option>
            <option value="Argent">Argent / épargne</option>
          </select>
        </div>

        <div className="frow-2">
          <div className="frow">
            <label>Libellé</label>
            <input value={form.libelle} onChange={e => set('libelle', e.target.value)} placeholder="Ex: MacBook…" />
          </div>
          <div className="frow">
            <label>Catégorie</label>
            <select value={form.cat} onChange={e => set('cat', e.target.value)}>
              {state.categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="frow-2">
          <div className="frow">
            <label>{isFlux ? 'Montant mensuel' : 'Valeur initiale'}</label>
            <input type="number" value={form.valeur} onChange={e => set('valeur', e.target.value)} placeholder="4000000" />
          </div>
          <div className="frow">
            <label>Devise</label>
            <select value={form.devise} onChange={e => set('devise', e.target.value)}>
              <option value="Ar">Ariary (Ar)</option>
              <option value="EUR">Euro (EUR)</option>
              <option value="USD">Dollar (USD)</option>
            </select>
          </div>
        </div>

        <div className="frow-2">
          <div className="frow">
            <label>Date de début</label>
            <input type="date" value={form.dateDebut} onChange={e => set('dateDebut', e.target.value)} />
          </div>
          <div className="frow">
            <label>Date de fin (opt.)</label>
            <input type="date" value={form.dateFin} onChange={e => set('dateFin', e.target.value)} />
          </div>
        </div>

        <div className="form-section">Paramètres financiers</div>
        <div className="frow-2">
          {!isFlux && (
            <div className="frow">
              <label>Amortissement (%/an)</label>
              <input type="number" value={form.taux} onChange={e => set('taux', e.target.value)} placeholder="5" step="0.1" />
            </div>
          )}
          {isArgent && (
            <div className="frow">
              <label>Intérêt composé (%/an)</label>
              <input type="number" value={form.txInteret} onChange={e => set('txInteret', e.target.value)} placeholder="4" step="0.1" />
            </div>
          )}
          {isFlux && (
            <div className="frow">
              <label>Jour de versement</label>
              <input type="number" value={form.jour} onChange={e => set('jour', e.target.value)} min="1" max="31" />
            </div>
          )}
        </div>

        <div className="macts">
          <button className="btn" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={handleSave}>Enregistrer</button>
        </div>
      </div>
    </div>
  )
}
