import { NavLink, useNavigate } from 'react-router-dom'
import { usePatrimoine } from '../context/PatrimoineContext.jsx'

const NAV = [
  { to: '/dashboard',   icon: 'ti-layout-dashboard', label: 'Tableau de bord', section: 'Principal' },
  { to: '/possessions', icon: 'ti-briefcase',         label: 'Possessions' },
  { to: '/cashflow',    icon: 'ti-arrows-exchange',   label: 'Cashflow' },
  { to: '/objectifs',   icon: 'ti-target',            label: 'Objectifs' },
  { to: '/scenarios',   icon: 'ti-chart-arrows',      label: 'Scénarios',   section: 'Analyse' },
  { to: '/alertes',     icon: 'ti-bell',              label: 'Alertes' },
  { to: '/documents',   icon: 'ti-files',             label: 'Documents',   section: 'Documents' },
  { to: '/settings',    icon: 'ti-settings',          label: 'Paramètres',  section: 'Paramètres' },
]

export default function Sidebar() {
  const { state, dispatch } = usePatrimoine()
  const { personne } = state
  const initials = personne.nom.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()

  function editNom() {
    const n = prompt('Nom du possesseur :', personne.nom)
    if (n?.trim()) dispatch({ type: 'SET_PERSONNE', payload: { nom: n.trim() } })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Patrimoine</h1>
        <p>Gestion économique</p>
      </div>
      <nav className="sidebar-nav">
        {NAV.map(item => (
          <div key={item.to}>
            {item.section && <div className="nav-section">{item.section}</div>}
            <NavLink
              to={item.to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <i className={`ti ${item.icon}`} />
              {item.label}
            </NavLink>
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="personne-card">
          <div className="avatar">{initials}</div>
          <div className="personne-info">
            <div className="name">{personne.nom}</div>
            <div className="role">Possesseur</div>
          </div>
          <button className="btn-icon" onClick={editNom} title="Modifier">
            <i className="ti ti-edit" />
          </button>
        </div>
      </div>
    </aside>
  )
}
