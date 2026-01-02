<template>
  <div class="min-h-screen bg-black text-white p-4">
    <div class="max-w-7xl mx-auto">
      <header class="mb-6">
        <h1 class="text-3xl font-bold">Биржа</h1>
        <p class="text-gray-400">BTC/USDT</p>
      </header>

      <div v-if="loading" class="text-center py-20">
        <div class="text-gray-400">Загрузка...</div>
      </div>

      <div v-else-if="error" class="text-center py-20">
        <div class="text-red-400">{{ error }}</div>
      </div>

      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="lg:col-span-2 space-y-4">
          <div class="bg-gray-900 rounded-lg p-4">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xl font-semibold">График</h2>
              <div class="text-sm text-gray-400">
                Объем 24ч: <span class="text-white">{{ volume24h.toFixed(2) }}</span>
              </div>
            </div>
            <div class="h-96">
              <CandlestickChart :candles="candles" />
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <Orderbook
            :bids="orderbook.bids"
            :asks="orderbook.asks"
            :current-price="currentPrice"
            :change24h="change24h"
          />
          
          <OrderForm @submit="handleOrderSubmit" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useMarketStore } from '~/stores/market'
import type { CreateOrderRequest } from '~/utils/api-client'

const marketStore = useMarketStore()
const { candles, orderbook, currentPrice, volume24h, change24h, loading, error } = storeToRefs(marketStore)

onMounted(() => {
  marketStore.fetchMarketData()
})

const handleOrderSubmit = async (order: CreateOrderRequest) => {
  await marketStore.createOrder(order)
}
</script>
