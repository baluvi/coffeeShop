import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import menuRoutes from './routes/menuRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Подключаем эндпоинты меню
app.use('/api/menu', menuRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'menu-service' });
});

app.listen(PORT, () => {
  console.log(`[INFO] Menu Service успешно запущен на http://localhost:${PORT}`);
});