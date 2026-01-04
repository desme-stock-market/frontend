import { Kafka } from 'kafkajs'

let lastMarketData: any = null
let consumer: any = null

async function startConsumer() {
  if (consumer) return

  const kafka = new Kafka({
    clientId: 'frontend-api',
    brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
  })

  consumer = kafka.consumer({ groupId: 'frontend-api' })
  await consumer.connect()
  await consumer.subscribe({ topic: 'market-data', fromBeginning: false })

  consumer.run({
    eachMessage: async ({ message }: any) => {
      if (message.value) {
        lastMarketData = JSON.parse(message.value.toString())
      }
    },
  })
}

startConsumer()

export default defineEventHandler(() => {
  return lastMarketData || { symbol: 'TOKEN', last_price: 0, last_volume: 0, timestamp: Date.now() }
})
