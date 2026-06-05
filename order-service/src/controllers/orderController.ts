import { Request, Response } from 'express';
import prisma from '../prisma';
import { publishOrderCreated } from '../rabbitmq';

export const createOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, items } = req.body; // items: [{ productId, quantity }]

    if (!userId || !items || items.length === 0) {
      res.status(400).json({ error: 'userId and items are required' });
      return;
    }

    // 1. Считаем итоговую сумму заказа, подтягивая цены товаров из базы данных
    let totalPrice = 0;
    const productIds = items.map((item: any) => Number(item.productId));
    
    const dbProducts = await prisma.products.findMany({
      where: { id: { in: productIds } }
    });

    const productPricesMap = new Map(dbProducts.map(p => [p.id, Number(p.price)]));

    // Проверяем, все ли товары существуют
    for (const item of items) {
      const price = productPricesMap.get(Number(item.productId));
      if (!price) {
        res.status(400).json({ error: `Product with ID ${item.productId} not found` });
        return;
      }
      totalPrice += price * Number(item.quantity);
    }

    // 2. Создаем заказ и позиции заказа в транзакции базы данных
    const newOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.orders.create({
        data: {
          user_id: Number(userId),
          total_price: totalPrice,
          status: 'new'
        }
      });

      const orderItemsData = items.map((item: any) => ({
        order_id: order.id,
        product_id: Number(item.productId),
        quantity: Number(item.quantity)
      }));

      await tx.order_items.createMany({
        data: orderItemsData
      });

      return order;
    });

    // 3. Формируем событие для RabbitMQ
    const orderEvent = {
      userId: newOrder.user_id,
      orderId: newOrder.id,
      totalPrice: totalPrice,
      createdAt: newOrder.created_at
    };

    // Отправляем асинхронное событие в очередь RabbitMQ
    await publishOrderCreated(orderEvent);

    res.status(201).json({
      message: 'Order created successfully',
      order: newOrder
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
// Получить историю заказов пользователя (с перечнем позиций и товаров)
export const getOrderHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const history = await prisma.orders.findMany({
      where: { user_id: Number(userId) },
      include: {
        order_items: {
          include: {
            products: true // подтягиваем названия и цены купленных товаров
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });
    res.status(200).json(history);
  } catch (error) {
    console.error('Error fetching order history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Получить бонусный баланс пользователя
export const getLoyaltyBalance = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const balance = await prisma.loyalty_balance.findUnique({
      where: { user_id: Number(userId) }
    });
    res.status(200).json(balance || { balance: 0 });
  } catch (error) {
    console.error('Error fetching loyalty balance:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};