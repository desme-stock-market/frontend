import { defineStore } from 'pinia'
import { apiClient, type MarketData, type CreateOrderRequest } from '~/utils/api-client'

export const useMarketStore = defineStore('market', {
  state: () => ({
    marketData: null as MarketData | null,
    loading: false,
    error: null as string | null,
  }),

  getters: {
    candles: (state) => state.marketData?.candles || [],
    orderbook: (state) => state.marketData?.orderbook || { bids: [], asks: [] },
    currentPrice: (state) => state.marketData?.currentPrice || 0,
    volume24h: (state) => state.marketData?.volume24h || 0,
    change24h: (state) => state.marketData?.change24h || 0,
  },

  actions: {
    async fetchMarketData() {
      this.loading = true
      this.error = null
      try {
        this.marketData = await apiClient.getMarketData()
      } catch (e) {
        this.error = e instanceof Error ? e.message : 'Unknown error'
      } finally {
        this.loading = false
      }
    },

    async createOrder(order: CreateOrderRequest) {
      try {
        const result = await apiClient.createOrder(order)
        await this.fetchMarketData()
        return result
      } catch (e) {
        throw e instanceof Error ? e : new Error('Failed to create order')
      }
    },
  },
})
