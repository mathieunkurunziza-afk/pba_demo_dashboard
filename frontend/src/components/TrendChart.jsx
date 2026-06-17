import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js"
import { Line } from "react-chartjs-2"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const TERMS = ["Term 1", "Term 2", "Term 3"]

export function TrendChart({ label, data = [], target, alertT3 = false }) {
  const pointColors = data.map((_, i) =>
    alertT3 && i === 2 ? "#c0392b" : "#1a6b3a"
  )

  const datasets = [
    {
      label,
      data,
      borderColor: "#1a6b3a",
      backgroundColor: "#1a6b3a22",
      pointBackgroundColor: pointColors,
      pointRadius: 5,
      tension: 0.3,
    },
  ]

  if (target !== undefined) {
    const targetArr = Array.isArray(target) ? target : [target, target, target]
    datasets.push({
      label: "Target",
      data: targetArr,
      borderColor: "#aaa",
      borderDash: [6, 4],
      pointRadius: 0,
      tension: 0,
    })
  }

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "bottom" },
      title: { display: false },
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: { callback: (v) => `${v}%` },
      },
    },
  }

  return (
    <Line
      data={{ labels: TERMS, datasets }}
      options={options}
    />
  )
}
