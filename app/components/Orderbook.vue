<template>
  <div class="bg-gray-900 rounded-lg p-4">
    <h3 class="text-lg font-semibold text-white mb-4">Ордербук</h3>
    
    <div class="space-y-2">
      <div class="grid grid-cols-3 text-xs text-gray-400 mb-2">
        <div>Цена</div>
        <div class="text-right">Объем</div>
        <div class="text-right">Сумма</div>
      </div>

      <div class="space-y-1">
        <div
          v-for="(ask, i) in asks"
          :key="`ask-${i}`"
          class="grid grid-cols-3 text-sm relative"
        >
          <div class="absolute inset-0 bg-red-500/10" :style="{ width: `${ask.percentage}%` }"></div>
          <div class="text-red-400 relative z-10">{{ ask.price.toLocaleString() }}</div>
          <div class="text-gray-300 text-right relative z-10">{{ ask.amount.toFixed(4) }}</div>
          <div class="text-gray-400 text-right relative z-10">{{ ask.total.toFixed(2) }}</div>
        </div>
      </div>

      <div class="py-3 text-center">
        <div class="text-2xl font-bold" :class="change24h >= 0 ? 'text-green-400' : 'text-red-400'">
          {{ currentPrice.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400">
          {{ change24h >= 0 ? '+' : '' }}{{ change24h.toFixed(2) }}%
        </div>
      </div>

      <div class="space-y-1">
        <div
          v-for="(bid, i) in bids"
          :key="`bid-${i}`"
          class="grid grid-cols-3 text-sm relative"
        >
          <div class="absolute inset-0 bg-green-500/10" :style="{ width: `${bid.percentage}%` }"></div>
          <div class="text-green-400 relative z-10">{{ bid.price.toLocaleString() }}</div>
          <div class="text-gray-300 text-right relative z-10">{{ bid.amount.toFixed(4) }}</div>
          <div class="text-gray-400 text-right relative z-10">{{ bid.total.toFixed(2) }}</div>
        </div>
      </div>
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

const maxBidAmount = computed(() => Math.max(...props.bids.map(b => b.amount), 0))
const maxAskAmount = computed(() => Math.max(...props.asks.map(a => a.amount), 0))

const bids = computed(() =>
  props.bids.map(bid => ({
    ...bid,
    total: bid.price * bid.amount,
    percentage: (bid.amount / maxBidAmount.value) * 100,
  }))
)

const asks = computed(() =>
  props.asks.slice().reverse().map(ask => ({
    ...ask,
    total: ask.price * ask.amount,
    percentage: (ask.amount / maxAskAmount.value) * 100,
  }))
)
</script>
