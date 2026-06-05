import amqp from 'amqplib';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';
const QUEUE_NAME = 'order_queue';

async function startLoyaltyService() {
  try {
    console.log('[INFO] Подключение к RabbitMQ...');
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();

    // Гарантируем, что очередь существует
    await channel.assertQueue(QUEUE_NAME, { durable: true });

    console.log(`[INFO] Loyalty Service успешно запущен. Ожидание сообщений в очереди "${QUEUE_NAME}"...`);

    // Начинаем слушать очередь RabbitMQ
    channel.consume(QUEUE_NAME, async (msg) => {
      if (msg !== null) {
        try {
          const content = msg.content.toString();
          const orderEvent = JSON.parse(content);

          console.log(`\n[RABBITMQ] Получено событие order.created для Заказа #${orderEvent.orderId}`);
          console.log(`[DATA] Считаем бонусы. Пользователь ID: ${orderEvent.userId}, Сумма заказа: ${orderEvent.totalPrice} руб.`);

          // Начисляем кэшбэк в размере 10% от суммы заказа (округляем в меньшую сторону)
          const cashbackPoints = Math.floor(Number(orderEvent.totalPrice) * 0.1);

          // Обновляем баланс лояльности в базе данных PostgreSQL для этого пользователя
          await prisma.loyalty_balance.update({
            where: { user_id: Number(orderEvent.userId) },
            data: {
              balance: {
                increment: cashbackPoints // атомарно увеличиваем баланс на количество начисленных баллов
              }
            }
          });

          console.log(`[SUCCESS] Начислено +${cashbackPoints} бонусов для Пользователя ID ${orderEvent.userId}!`);

          // Подтверждаем RabbitMQ, что сообщение успешно обработано (оно сотрется из очереди)
          channel.ack(msg);
        } catch (err) {
          console.error('[ERROR] Ошибка при обработке сообщения очереди:', err);
          // В случае непредвиденного сбоя возвращаем сообщение в очередь для повторной обработки
          channel.nack(msg);
        }
      }
    });
  } catch (error) {
    console.error('[FATAL] Не удалось запустить Loyalty Service:', error);
  }
}

startLoyaltyService();