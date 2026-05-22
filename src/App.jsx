import { Routes, Route, Navigate } from 'react-router-dom'
import { usePatrimoine } from './context/PatrimoineContext.jsx'
import { useEffect } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import Toast from './components/Toast.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Possessions from './pages/Possessions.jsx'
import Cashflow from './pages/Cashflow.jsx'
import Objectifs from './pages/Objectifs.jsx'
import Scenarios from './pages/Scenarios.jsx'
import Alertes from './pages/Alertes.jsx'
import Documents from './pages/Documents.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  const { state } = usePatrimoine()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme)
  }, [state.theme])

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className="content">
          <Routes>
            <Route path="/"            element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"   element={<Dashboard />} />
            <Route path="/possessions" element={<Possessions />} />
            <Route path="/cashflow"    element={<Cashflow />} />
            <Route path="/objectifs"   element={<Objectifs />} />
            <Route path="/scenarios"   element={<Scenarios />} />
            <Route path="/alertes"     element={<Alertes />} />
            <Route path="/documents"   element={<Documents />} />
            <Route path="/settings"    element={<Settings />} />
          </Routes>
        </div>
      </div>
      <Toast />
    </div>
  )
}
