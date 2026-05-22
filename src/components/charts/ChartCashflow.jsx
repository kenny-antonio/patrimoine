import { useRef, useEffect } from 'react'
import { Chart, registerables } from 'chart.js'
import { useChartData } from '../../hooks/useChartData.js'
import { useCurrency } from '../../hooks/useCurrency.js'
Chart.register(...registerables)

export default function ChartCashflow() {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)
  const { getCashflowPoints } = useChartData()
  const { fmt } = useCurrency()

  useEffect(() => {
    const { labels, rev, dep, net } = getCashflowPoints()
    if (chartRef.current) chartRef.current.destroy()
    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Revenus',  data: rev,           backgroundColor: 'rgba(45,90,61,.7)',  borderRadius: 3 },
          { label: 'Dépenses', data: dep.map(v=>-v), backgroundColor: 'rgba(139,37,37,.7)', borderRadius: 3 },
          { label: 'Net',      data: net, type: 'line', borderColor: '#B8860B', borderWidth: 2, pointRadius: 2, tension: .3 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { font: { size: 11 } } }, tooltip: { callbacks: { label: c => c.dataset.label + ': ' + fmt(Math.abs(c.parsed.y)) } } },
        scales: {
          y: { ticks: { callback: v => fmt(Math.abs(v)), font: { size: 10 } }, grid: { color: 'rgba(128,128,128,.08)' } },
          x: { ticks: { font: { size: 10 } }, grid: { display: false } },
        },
      },
    })
    return () => chartRef.current?.destroy()
  }, [getCashflowPoints, fmt])

  return <canvas ref={canvasRef} />
}
