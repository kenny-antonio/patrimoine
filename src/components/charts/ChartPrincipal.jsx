import { useRef, useEffect } from 'react'
import { Chart, registerables } from 'chart.js'
import { useChartData } from '../../hooks/useChartData.js'
import { useCurrency } from '../../hooks/useCurrency.js'
Chart.register(...registerables)

export default function ChartPrincipal({ nMonths = 12 }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)
  const { getMonthlyPoints, getSimPoints } = useChartData()
  const { fmt } = useCurrency()

  useEffect(() => {
    const { labels: labelsR, data: dataR } = getMonthlyPoints(nMonths)
    const { labels: labelsS, data: dataS } = getSimPoints()
    const allLabels = [...labelsR, ...labelsS]
    const allReal  = [...dataR,   ...labelsS.map(() => null)]
    const allSim   = [...labelsR.map(() => null), ...dataS]

    if (chartRef.current) chartRef.current.destroy()
    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: allLabels,
        datasets: [
          { label: 'Réel', data: allReal, borderColor: '#2D5A3D', backgroundColor: 'rgba(45,90,61,.06)', borderWidth: 2, pointRadius: 2, fill: true, tension: .35, spanGaps: false },
          { label: 'Projection', data: allSim, borderColor: '#4A8B61', backgroundColor: 'rgba(74,139,97,.05)', borderWidth: 2, pointRadius: 2, fill: true, tension: .35, borderDash: [5, 4], spanGaps: false },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => fmt(c.parsed.y) } } },
        scales: {
          y: { ticks: { callback: v => fmt(v), font: { size: 11 } }, grid: { color: 'rgba(128,128,128,.08)' } },
          x: { ticks: { font: { size: 10 }, autoSkip: true, maxRotation: 40 }, grid: { display: false } },
        },
      },
    })
    return () => chartRef.current?.destroy()
  }, [nMonths, getMonthlyPoints, getSimPoints, fmt])

  return <canvas ref={canvasRef} />
}
