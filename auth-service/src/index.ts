import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';

// Загружаем переменные окружения из .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Настройка middleware
app.use(cors());
app.use(express.json());

// Подключаем маршруты авторизации
app.use('/api/auth', authRoutes);

// Простой роут проверки работоспособности (Health check)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'auth-service' });
});

app.listen(PORT, () => {
  console.log(`[INFO] Auth Service успешно запущен на http://localhost:${PORT}`);
});