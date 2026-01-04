export interface MarketSnapshot {
  symbol: string
  last_price: number
  last_volume: number
  timestamp: number
}

export interface OrderbookItem {
  price: number
  amount: number
}

class ApiClient {
  private intervalId: number | null = null

  subscribeToMarket(callback: (data: MarketSnapshot) => void): () => void {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/market')
        const data = await response.json()
        callback(data)
      } catch (error) {
        console.error('Failed to fetch market data:', error)
      }
    }

    fetchData()
    this.intervalId = setInterval(fetchData, 1000) as any

    return () => {
      if (this.intervalId) {
        clearInterval(this.intervalId)
        this.intervalId = null
      }
    }
  }

  async getOrderbook(): Promise<{ bids: OrderbookItem[]; asks: OrderbookItem[] }> {
    const response = await fetch('/api/orderbook')
    return response.json()
  }
}

export const apiClient = new ApiClient()
