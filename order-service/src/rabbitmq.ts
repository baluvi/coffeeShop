import amqp from 'amqplib';

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';

export const publishOrderCreated = async (orderEvent: any) => {
  try {
    // Подключаемся к локальному брокеру сообщений RabbitMQ
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();
    const queue = 'order_queue';

    // Создаем очередь, если её еще нет
    await channel.assertQueue(queue, { durable: true });
    
    // Отправляем буфер с JSON-содержимым события
    channel.sendToQueue(queue, Buffer.from(JSON.stringify(orderEvent)), {
      persistent: true // сообщение сохранится на диске, если RabbitMQ перезагрузится
    });

    console.log(`[RABBITMQ] Опубликовано событие order.created для Заказа #${orderEvent.orderId}`);
    
    await channel.close();
    await connection.close();
  } catch (error) {
    console.error('[RABBITMQ] Ошибка отправки события:', error);
  }
};