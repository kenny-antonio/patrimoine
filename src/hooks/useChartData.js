import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { getTotal, getValeur } from '../utils/calculs.js'

export function useChartData() {
  const { state } = usePatrimoine()
  const { possessions, dateEval, dateSim, rates } = state

  function getMonthlyPoints(nMonths) {
    const evalDate = new Date(dateEval)
    const labels = [], data = []
    for (let i = nMonths - 1; i >= 0; i--) {
      const d = new Date(evalDate)
      d.setMonth(d.getMonth() - i)
      labels.push(d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }))
      data.push(Math.round(getTotal(possessions, d.toISOString().slice(0, 10), rates)))
    }
    return { labels, data }
  }

  function getSimPoints() {
    if (!dateSim || dateSim <= dateEval) return { labels: [], data: [] }
    const evalDate = new Date(dateEval)
    const simDate = new Date(dateSim)
    const months = Math.round((simDate - evalDate) / (1000 * 60 * 60 * 24 * 30.5))
    const pts = Math.min(months, 8)
    const labels = [], data = []
    for (let i = 1; i <= pts; i++) {
      const d = new Date(evalDate)
      d.setMonth(d.getMonth() + Math.round(i * months / pts))
      labels.push(d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }))
      data.push(Math.round(getTotal(possessions, d.toISOString().slice(0, 10), rates)))
    }
    return { labels, data }
  }

  function getPieData() {
    const byType = { BienMateriel: 0, FluxPositif: 0, FluxNegatif: 0, Argent: 0 }
    possessions.forEach(p => {
      const v = getValeur(p, dateEval, rates)
      if (v > 0) byType[p.type] += v
    })
    return byType
  }

  function getCashflowPoints() {
    const evalDate = new Date(dateEval)
    const labels = [], rev = [], dep = [], net = []
    for (let i = 0; i < 12; i++) {
      const d = new Date(evalDate); d.setMonth(d.getMonth() + i + 1)
      const dp = new Date(d); dp.setMonth(dp.getMonth() - 1)
      let r = 0, de = 0
      possessions.forEach(p => {
        if (p.type === 'FluxPositif') {
          r += Math.max(0, getValeur(p, d.toISOString().slice(0, 10), rates) - getValeur(p, dp.toISOString().slice(0, 10), rates))
        }
        if (p.type === 'FluxNegatif') {
          de += Math.max(0, Math.abs(getValeur(p, d.toISOString().slice(0, 10), rates)) - Math.abs(getValeur(p, dp.toISOString().slice(0, 10), rates)))
        }
      })
      labels.push(d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }))
      rev.push(Math.round(r)); dep.push(Math.round(de)); net.push(Math.round(r - de))
    }
    return { labels, rev, dep, net }
  }

  return { getMonthlyPoints, getSimPoints, getPieData, getCashflowPoints }
}
