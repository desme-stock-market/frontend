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
    historyOffset: 0,
    hasMoreHistory: true,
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
    async loadMoreHistory() {
      if (!this.hasMoreHistory) return

      try {
        const history = await $fetch(`/api/trades-history?limit=200&offset=${this.historyOffset}`)
        if (Array.isArray(history) && history.length > 0) {
          const newData = history.reverse().map((trade: any) => ({
            time: new Date(trade.timestamp).getTime(),
            value: parseFloat(trade.price)
          }))
          this.priceHistory = [...newData, ...this.priceHistory]
          this.historyOffset += history.length
          if (history.length < 200) {
            this.hasMoreHistory = false
          }
        } else {
          this.hasMoreHistory = false
        }
      } catch (e) {
        console.error('Failed to load more history:', e)
      }
    },

    async startStream() {
      this.loading = true
      this.error = null

      // Load initial chunk
      await this.loadMoreHistory()
      if (this.priceHistory.length > 0) {
        this.currentPrice = this.priceHistory[this.priceHistory.length - 1].value
      }

      const unsubscribe = apiClient.subscribeToMarket((data: MarketSnapshot) => {
        this.currentPrice = data.last_price
        this.lastVolume = data.last_volume
        this.symbol = data.symbol
        this.loading = false

        this.priceHistory.push({ time: data.timestamp, value: data.last_price })
        if (this.priceHistory.length > 5000) {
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