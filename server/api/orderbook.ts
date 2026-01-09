import { Kafka } from "kafkajs";

interface BookOrder {
    order_id: number;
    user_id: string;
    price: string;
    amount: number;
}

interface OrderPlacedEvent {
    OrderPlaced: {
        order: BookOrder;
        side: "Buy" | "Sell";
    };
}

const orderbook = {
    bids: [] as Array<{ price: number; amount: number }>,
    asks: [] as Array<{ price: number; amount: number }>,
};

let consumer: any = null;

async function startConsumer(brokers: string) {
    if (consumer) return;

    const kafka = new Kafka({
        clientId: "frontend-orderbook",
        brokers: [brokers || 'localhost:9092'],
    });

    consumer = kafka.consumer({ groupId: "frontend-orderbook" });
    await consumer.connect();
    await consumer.subscribe({ topic: "trades", fromBeginning: false });

    consumer.run({
        eachMessage: async ({ message }: any) => {
            if (message.value) {
                try {
                    const event: OrderPlacedEvent = JSON.parse(
                        message.value.toString(),
                    );

                    if (event.OrderPlaced) {
                        const { order, side } = event.OrderPlaced;
                        const price = parseFloat(order.price);
                        const amount = order.amount / 1_000_000;

                        if (side === "Buy") {
                            const existing = orderbook.bids.find(
                                (b) => b.price === price,
                            );
                            if (existing) {
                                existing.amount += amount;
                            } else {
                                orderbook.bids.push({ price, amount });
                                orderbook.bids.sort(
                                    (a, b) => b.price - a.price,
                                );
                                if (orderbook.bids.length > 15)
                                    orderbook.bids = orderbook.bids.slice(
                                        0,
                                        15,
                                    );
                            }
                        } else {
                            const existing = orderbook.asks.find(
                                (a) => a.price === price,
                            );
                            if (existing) {
                                existing.amount += amount;
                            } else {
                                orderbook.asks.push({ price, amount });
                                orderbook.asks.sort(
                                    (a, b) => a.price - b.price,
                                );
                                if (orderbook.asks.length > 15)
                                    orderbook.asks = orderbook.asks.slice(
                                        0,
                                        15,
                                    );
                            }
                        }
                    }
                } catch (e) {
                    // Ignore parse errors
                }
            }
        },
    });
}

export default defineEventHandler((event) => {
    const config = useRuntimeConfig()
    console.log('[ORDERBOOK] kafkaBrokers:', config.kafkaBrokers)
    startConsumer(config.kafkaBrokers || 'host.docker.internal:30092')
    return {
        bids: orderbook.bids.slice(0, 10),
        asks: orderbook.asks.slice(0, 10),
    };
});
