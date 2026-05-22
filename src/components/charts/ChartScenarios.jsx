import { useRef, useEffect } from 'react'
import { Chart, registerables } from 'chart.js'
import { usePatrimoine } from '../../context/PatrimoineContext.jsx'
import { useCurrency } from '../../hooks/useCurrency.js'
import { getValeur } from '../../utils/calculs.js'
Chart.register(...registerables)

const SCENARIOS = [
  { id: 0, name: 'Actuel',       color: '#2D5A3D', mod: null },
  { id: 1, name: 'Revenu +20%',  color: '#1A3D6B', mod: { type: 'FluxPositif', factor: 1.2 } },
  { id: 2, name: 'Dépenses -15%',color: '#B8860B', mod: { type: 'FluxNegatif', factor: 0.85 } },
]

function getTotalSc(possessions, dateStr, rates, sc) {
  return possessions.reduce((s, p) => {
    if (sc?.mod && p.type === sc.mod.type) {
      return s + getValeur({ ...p, valeur: p.valeur * sc.mod.factor }, dateStr, rates)
    }
    return s + getValeur(p, dateStr, rates)
  }, 0)
}

export default function ChartScenarios({ active = 0 }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)
  const { state } = usePatrimoine()
  const { fmt, rates } = useCurrency()
  const { possessions, dateEval } = state

  useEffect(() => {
    const evalDate = new Date(dateEval)
    const labels = []
    for (let i = 0; i < 24; i++) {
      const d = new Date(evalDate); d.setMonth(d.getMonth() + i)
      labels.push(d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }))
    }
    if (chartRef.current) chartRef.current.destroy()
    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: SCENARIOS.map(sc => ({
          label: sc.name,
          data: labels.map((_, i) => { const d = new Date(evalDate); d.setMonth(d.getMonth() + i); return Math.round(getTotalSc(possessions, d.toISOString().slice(0, 10), rates, sc)) }),
          borderColor: sc.color,
          borderWidth: active === sc.id ? 2.5 : 1.5,
          borderDash: sc.id === 0 ? [] : [5, 4],
          pointRadius: 0, tension: .3, fill: false,
        })),
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { font: { size: 11 } } }, tooltip: { callbacks: { label: c => c.dataset.label + ': ' + fmt(c.parsed.y) } } },
        scales: {
          y: { ticks: { callback: v => fmt(v), font: { size: 10 } }, grid: { color: 'rgba(128,128,128,.08)' } },
          x: { ticks: { font: { size: 10 }, autoSkip: true }, grid: { display: false } },
        },
      },
    })
    return () => chartRef.current?.destroy()
  }, [possessions, dateEval, rates, active, fmt])

  return <canvas ref={canvasRef} />
}
