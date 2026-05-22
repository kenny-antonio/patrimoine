import { useRef, useEffect } from 'react'
import { Chart, registerables } from 'chart.js'
import { useChartData } from '../../hooks/useChartData.js'
import { useCurrency } from '../../hooks/useCurrency.js'
Chart.register(...registerables)

export default function ChartPie() {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)
  const { getPieData } = useChartData()
  const { fmt } = useCurrency()

  useEffect(() => {
    const d = getPieData()
    if (chartRef.current) chartRef.current.destroy()
    chartRef.current = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: {
        labels: ['Biens', 'Revenus', 'Dépenses', 'Argent'],
        datasets: [{ data: [d.BienMateriel, d.FluxPositif, Math.abs(d.FluxNegatif), d.Argent], backgroundColor: ['#1A3D6B', '#2D5A3D', '#8B2525', '#B8860B'], borderWidth: 0, hoverOffset: 6 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { font: { size: 11 }, padding: 12 } }, tooltip: { callbacks: { label: c => c.label + ': ' + fmt(c.parsed) } } },
        cutout: '60%',
      },
    })
    return () => chartRef.current?.destroy()
  }, [getPieData, fmt])

  return <canvas ref={canvasRef} />
}
