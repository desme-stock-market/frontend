import { defineStore } from 'pinia'
import { apiClient, type MarketSnapshot, type OrderbookItem } from '~/utils/api-client'

export const useMarketStore = defineStore('market', {
  state: () => ({
    currentPrice: 0,
    lastVolume: 0,
    symbol: 'TOKEN',
    priceHistory: [] as Array<{ time: number; value: number }>,
    bids: [] as OrderbookItem[],
    asks: [] as OrderbookItem[],
    loading: true,
    error: null as string | null,
  }),

  getters: {
    priceChange: (state) => {
      if (state.priceHistory.length < 2) return 0
      const first = state.priceHistory[0].value
      const last = state.priceHistory[state.priceHistory.length - 1].value
      return ((last - first) / first) * 100
    },
  },

  actions: {
    startStream() {
      this.loading = true
      this.error = null

      const unsubscribe = apiClient.subscribeToMarket((data: MarketSnapshot) => {
        this.currentPrice = data.last_price
        this.lastVolume = data.last_volume
        this.symbol = data.symbol
        this.loading = false

        this.priceHistory.push({ time: data.timestamp, value: data.last_price })
        // Keep all history for full chart
        if (this.priceHistory.length > 1000) {
          this.priceHistory.shift()
        }
      })

      this.startOrderbookPolling()

      return unsubscribe
    },

    async startOrderbookPolling() {
      const poll = async () => {
        try {
          const data = await apiClient.getOrderbook()
          this.bids = data.bids
          this.asks = data.asks
        } catch (e) {
          console.error('Failed to fetch orderbook:', e)
        }
      }

      poll()
      setInterval(poll, 2000)
    },
  },
})