import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import proxy from 'express-http-proxy';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Разрешаем CORS-запросы от нашего фронтенда
app.use(cors());

// Важно: для проксирования сырых запросов тело (body-parser) разбирать НЕ нужно,
// express-http-proxy сам корректно перенаправит потоки данных.

// 1. Проксируем запросы авторизации на порт 3001
app.use('/api/auth', proxy('http://localhost:3001', {
  proxyReqPathResolver: (req) => {
    return `/api/auth${req.url}`;
  }
}));

// 2. Проксируем запросы меню на порт 3002
app.use('/api/menu', proxy('http://localhost:3002', {
  proxyReqPathResolver: (req) => {
    return `/api/menu${req.url}`;
  }
}));

// Проверка работоспособности самого шлюза
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'api-gateway' });
});

app.listen(PORT, () => {
  console.log(`[INFO] API Gateway успешно запущен на http://localhost:${PORT}`);
});

app.use('/api/orders', proxy('http://localhost:3003', {
  proxyReqPathResolver: (req) => {
    return `/api/orders${req.url}`;
  }
}));