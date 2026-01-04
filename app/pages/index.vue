<template>
  <div class="min-h-screen bg-black text-white p-4">
    <div class="max-w-[1800px] mx-auto">
      <header class="mb-4">
        <h1 class="text-2xl font-bold">TOKEN ICO Trading</h1>
        <p class="text-gray-500 text-sm">Real-time market data • Scroll to zoom • Drag to pan</p>
      </header>

      <div v-if="loading" class="text-center py-20">
        <div class="text-gray-400">Connecting to market...</div>
      </div>

      <div v-else-if="error" class="text-center py-20">
        <div class="text-red-400">{{ error }}</div>
      </div>

      <div v-else class="space-y-4">
        <!-- Stats Bar -->
        <div class="bg-gray-900 rounded-lg p-4">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div class="text-gray-500 text-xs mb-1">Symbol</div>
              <div class="text-xl font-bold font-mono">{{ symbol }}</div>
            </div>
            <div>
              <div class="text-gray-500 text-xs mb-1">Current Price</div>
              <div class="text-xl font-bold font-mono" :class="priceChange >= 0 ? 'text-green-400' : 'text-red-400'">
                ${{ currentPrice.toFixed(4) }}
              </div>
            </div>
            <div>
              <div class="text-gray-500 text-xs mb-1">24h Change</div>
              <div class="text-xl font-bold font-mono" :class="priceChange >= 0 ? 'text-green-400' : 'text-red-400'">
                {{ priceChange >= 0 ? '+' : '' }}{{ priceChange.toFixed(2) }}%
              </div>
            </div>
            <div>
              <div class="text-gray-500 text-xs mb-1">Last Volume</div>
              <div class="text-xl font-mono">{{ lastVolume.toFixed(2) }}</div>
            </div>
          </div>
        </div>

        <!-- Chart + Orderbook -->
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div class="lg:col-span-3 bg-gray-900 rounded-lg p-4">
            <div class="flex justify-between items-center mb-3">
              <h2 class="text-lg font-semibold">Price Chart</h2>
              <button 
                @click="resetZoom"
                class="px-3 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded transition"
              >
                Reset Zoom
              </button>
            </div>
            <div class="h-[500px]">
              <PriceChart ref="chartRef" :data="priceHistory" />
            </div>
          </div>

          <div>
            <Orderbook
              :bids="bids"
              :asks="asks"
              :current-price="currentPrice"
              :change24h="priceChange"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useMarketStore } from '~/stores/market'

const marketStore = useMarketStore()
const { currentPrice, lastVolume, symbol, priceHistory, priceChange, bids, asks, loading, error } = storeToRefs(marketStore)

const chartRef = ref()

let unsubscribe: (() => void) | null = null

onMounted(() => {
  unsubscribe = marketStore.startStream()
})

onUnmounted(() => {
  unsubscribe?.()
})

function resetZoom() {
  if (chartRef.value?.chart) {
    chartRef.value.chart.resetZoom()
  }
}
</script>
