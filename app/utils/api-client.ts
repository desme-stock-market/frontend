export interface Candle {
  time: number
  open: number
  high: number
  low: number
  close: number
}

export interface OrderbookItem {
  price: number
  amount: number
}

export interface MarketData {
  candles: Candle[]
  orderbook: {
    bids: OrderbookItem[]
    asks: OrderbookItem[]
  }
  currentPrice: number
  volume24h: number
  change24h: number
}

export interface CreateOrderRequest {
  type: 'buy' | 'sell'
  price: number
  amount: number
}

class ApiClient {
  private baseUrl = ''

  async getMarketData(): Promise<MarketData> {
    const response = await fetch(`${this.baseUrl}/mocks/market-data.json`)
    return response.json()
  }

  async createOrder(order: CreateOrderRequest): Promise<{ success: boolean; orderId: string }> {
    await new Promise(resolve => setTimeout(resolve, 500))
    return { success: true, orderId: Math.random().toString(36).substr(2, 9) }
  }
}

export const apiClient = new ApiClient()
