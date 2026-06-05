import { Router } from 'express';
import { createOrder, getOrderHistory, getLoyaltyBalance } from '../controllers/orderController';

const router = Router();

router.post('/', createOrder);
router.get('/history/:userId', getOrderHistory); // Добавить эту строку
router.get('/loyalty/:userId', getLoyaltyBalance); // Добавить эту строку

export default router;