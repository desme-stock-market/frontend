import { Kafka } from 'kafkajs'

let consumer: any = null
let isConnected = false

async function getConsumer() {
  if (!consumer) {
    const kafka = new Kafka({
      clientId: 'frontend-api',
      brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
    })
    consumer = kafka.consumer({ groupId: 'frontend-stream' })
    await consumer.connect()
    await consumer.subscribe({ topic: 'market-data', fromBeginning: false })
    isConnected = true
  }
  return consumer
}

export default defineEventHandler(async (event) => {
  const stream = createEventStream(event)
  const consumer = await getConsumer()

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
