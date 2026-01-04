<template>
  <div class="bg-gray-900 rounded-lg p-4">
    <h3 class="text-lg font-semibold text-white mb-4">Order Book</h3>
    
    <div class="space-y-1">
      <!-- Asks (Sell orders) -->
      <div class="space-y-0.5">
        <div
          v-for="(ask, i) in displayAsks"
          :key="`ask-${i}`"
          class="grid grid-cols-3 text-sm relative py-0.5 hover:bg-red-900/20 cursor-pointer"
        >
          <div class="absolute inset-0 bg-red-500/10" :style="{ width: `${ask.percentage}%` }"></div>
          <div class="text-red-400 relative z-10 font-mono">${{ ask.price.toFixed(4) }}</div>
          <div class="text-gray-300 text-right relative z-10 font-mono">{{ ask.amount.toFixed(2) }}</div>
          <div class="text-gray-500 text-right relative z-10 font-mono text-xs">{{ ask.total.toFixed(2) }}</div>
        </div>
      </div>

      <!-- Current Price -->
      <div class="py-2 my-2 border-y border-gray-700">
        <div class="text-2xl font-bold font-mono" :class="priceChangeColor">
          ${{ currentPrice.toFixed(4) }}
        </div>
        <div class="text-xs" :class="priceChangeColor">
          {{ change24h >= 0 ? '↑' : '↓' }} {{ Math.abs(change24h).toFixed(2) }}%
        </div>
      </div>

      <!-- Bids (Buy orders) -->
      <div class="space-y-0.5">
        <div
          v-for="(bid, i) in displayBids"
          :key="`bid-${i}`"
          class="grid grid-cols-3 text-sm relative py-0.5 hover:bg-green-900/20 cursor-pointer"
        >
          <div class="absolute inset-0 bg-green-500/10" :style="{ width: `${bid.percentage}%` }"></div>
          <div class="text-green-400 relative z-10 font-mono">${{ bid.price.toFixed(4) }}</div>
          <div class="text-gray-300 text-right relative z-10 font-mono">{{ bid.amount.toFixed(2) }}</div>
          <div class="text-gray-500 text-right relative z-10 font-mono text-xs">{{ bid.total.toFixed(2) }}</div>
        </div>
      </div>
    </div>

    <!-- Column Headers -->
    <div class="grid grid-cols-3 text-xs text-gray-500 mt-4 pt-2 border-t border-gray-800">
      <div>Price (USD)</div>
      <div class="text-right">Amount</div>
      <div class="text-right">Total</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { OrderbookItem } from '~/utils/api-client'

const props = defineProps<{
  bids: OrderbookItem[]
  asks: OrderbookItem[]
  currentPrice: number
  change24h: number
}>()

const priceChangeColor = computed(() => 
  props.change24h >= 0 ? 'text-green-400' : 'text-red-400'
)

const maxBidAmount = computed(() => Math.max(...props.bids.map(b => b.amount), 1))
const maxAskAmount = computed(() => Math.max(...props.asks.map(a => a.amount), 1))

const displayBids = computed(() =>
  props.bids.slice(0, 15).map(bid => ({
    ...bid,
    total: bid.price * bid.amount,
    percentage: (bid.amount / maxBidAmount.value) * 100,
  }))
)

const displayAsks = computed(() =>
  props.asks.slice(0, 15).reverse().map(ask => ({
    ...ask,
    total: ask.price * ask.amount,
    percentage: (ask.amount / maxAskAmount.value) * 100,
  }))
)
</script>
