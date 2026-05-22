import { useLocation } from 'react-router-dom'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'

const TITLES = {
  '/dashboard':   'Tableau de bord',
  '/possessions': 'Possessions',
  '/cashflow':    'Cashflow',
  '/objectifs':   'Objectifs',
  '/scenarios':   'Scénarios',
  '/alertes':     'Alertes',
  '/documents':   'Documents',
  '/settings':    'Paramètres',
}

export default function Topbar() {
  const { state, dispatch } = usePatrimoine()
  const location = useLocation()
  const title = TITLES[location.pathname] || 'Patrimoine'

  function toggleTheme() {
    dispatch({ type: 'SET_THEME', payload: state.theme === 'light' ? 'dark' : 'light' })
  }

  function exportJSON() {
    const { history, ...data } = state
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `patrimoine-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }

  function importJSON(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        if (data.possessions) dispatch({ type: 'IMPORT', payload: data })
      } catch { alert('Fichier JSON invalide') }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <header className="topbar">
      <div className="topbar-title">{title}</div>
      <div className="topbar-actions">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <label style={{ fontSize: 12, color: 'var(--text2)' }}>Date</label>
          <input
            type="date"
            value={state.dateEval}
            onChange={e => dispatch({ type: 'SET_DATE_EVAL', payload: e.target.value })}
            style={{ fontSize: 12, padding: '5px 10px', width: 150 }}
          />
        </div>
        <button className="btn" onClick={exportJSON}><i className="ti ti-download" />Export</button>
        <label className="btn" style={{ cursor: 'pointer' }}>
          <i className="ti ti-upload" />Import
          <input type="file" accept=".json" style={{ display: 'none' }} onChange={importJSON} />
        </label>
        <button
          className="btn btn-primary"
          onClick={() => dispatch({ type: 'OPEN_MODAL' })}
        >
          <i className="ti ti-plus" />Ajouter
        </button>
        <button className="btn-icon theme-btn" onClick={toggleTheme} title="Thème">
          <i className={`ti ti-${state.theme === 'light' ? 'moon' : 'sun'}`} />
        </button>
      </div>
    </header>
  )
}
