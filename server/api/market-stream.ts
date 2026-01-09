import { Kafka } from 'kafkajs'

let consumer: any = null
let isConnected = false

async function getConsumer(brokers: string) {
  if (!consumer) {
    const kafka = new Kafka({
      clientId: 'frontend-api',
      brokers: [brokers || 'localhost:9092'],
    })
    consumer = kafka.consumer({ groupId: 'frontend-stream' })
    await consumer.connect()
    await consumer.subscribe({ topic: 'market-data', fromBeginning: false })
    isConnected = true
  }
  return consumer
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  console.log('[MARKET-STREAM] kafkaBrokers:', config.kafkaBrokers)
  const stream = createEventStream(event)
  const consumer = await getConsumer(config.kafkaBrokers || 'host.docker.internal:30092')

  if (!isConnected) {
    consumer.run({
      eachMessage: async ({ message }: any) => {
        if (message.value) {
          const data = JSON.parse(message.value.toString())
          await stream.push(JSON.stringify(data))
        }
      },
    })
  }

  return stream.send()
})
