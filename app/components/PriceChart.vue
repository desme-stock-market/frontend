<template>
  <div class="h-full">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script setup lang="ts">
import { Chart, registerables } from 'chart.js'
import { useMarketStore } from '~/stores/market'

Chart.register(...registerables)

const props = defineProps<{
  data: Array<{ time: number; value: number }>
}>()

const marketStore = useMarketStore()
const chartCanvas = ref<HTMLCanvasElement>()
let chart: Chart | null = null
let zoomPlugin: any = null
let isLoadingMore = false

function loadMoreHistory() {
  if (isLoadingMore || !marketStore.hasMoreHistory) return
  isLoadingMore = true
  marketStore.loadMoreHistory().finally(() => {
    isLoadingMore = false
  })
}

onMounted(async () => {
  if (!chartCanvas.value) return

  // Import zoom plugin only on client side
  const { default: zoom } = await import('chartjs-plugin-zoom')
  zoomPlugin = zoom
  Chart.register(zoomPlugin)

  chart = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Price (USD)',
        data: [],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 2,
        tension: 0.1,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: '#10B981',
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: 'index',
      },
      plugins: {
        legend: { 
          display: true,
          labels: { color: '#9CA3AF', font: { size: 12 } }
        },
        tooltip: {
          backgroundColor: 'rgba(17, 24, 39, 0.95)',
          titleColor: '#F3F4F6',
          bodyColor: '#D1D5DB',
          borderColor: '#374151',
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            title: (items) => {
              const item = items[0]
              return new Date(props.data[item.dataIndex].time * 1000).toLocaleString()
            },
            label: (item) => `Price: $${item.parsed.y.toFixed(4)}`
          }
        },
        zoom: {
          pan: {
            enabled: true,
            mode: 'x',
            onPanComplete: ({ chart }) => {
              const xScale = chart.scales.x
              if (xScale.min <= 10) {
                loadMoreHistory()
              }
            }
          },
          zoom: {
            wheel: {
              enabled: true,
            },
            mode: 'x',
            onZoomComplete: ({ chart }) => {
              const xScale = chart.scales.x
              if (xScale.min <= 10) {
                loadMoreHistory()
              }
            }
          },
        }
      },
      scales: {
        x: { 
          grid: { color: '#1F2937' },
          ticks: { 
            color: '#9CA3AF',
            maxRotation: 0,
            autoSkipPadding: 20,
          },
          title: {
            display: true,
            text: 'Time',
            color: '#9CA3AF'
          }
        },
        y: { 
          grid: { color: '#1F2937' },
          ticks: { 
            color: '#9CA3AF',
            callback: (value) => '$' + value.toFixed(4)
          },
          title: {
            display: true,
            text: 'Price (USD)',
            color: '#9CA3AF'
          }
        }
      }
    }
  })

  updateChart()
})

watch(() => props.data, updateChart, { deep: true })

function updateChart() {
  if (!chart || !props.data.length) return

  const labels = props.data.map(d => {
    const date = new Date(d.time * 1000)
    return date.toLocaleTimeString()
  })
  const values = props.data.map(d => d.value)

  chart.data.labels = labels
  chart.data.datasets[0].data = values
  chart.update('none')
}

onUnmounted(() => {
  chart?.destroy()
})

defineExpose({
  chart
})
</script>
