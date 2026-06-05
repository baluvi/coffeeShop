import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_123';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password, roleName } = req.body;

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required' });
      return;
    }

    // Проверяем, существует ли уже пользователь с таким логином
    const existingUser = await prisma.users.findUnique({
      where: { username }
    });

    if (existingUser) {
      res.status(400).json({ error: 'Username is already taken' });
      return;
    }

    // Ищем роль в базе данных (по умолчанию даем роль 'client')
    const targetRoleName = roleName || 'client';
    const role = await prisma.roles.findUnique({
      where: { role_name: targetRoleName }
    });

    if (!role) {
      res.status(400).json({ error: `Role ${targetRoleName} does not exist` });
      return;
    }

    // Шифруем (хешируем) пароль
    const hashedPassword = await bcrypt.hash(password, 10);

    // Создаем пользователя и его бонусный баланс в рамках одной транзакции базы данных
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.users.create({
        data: {
          username,
          email,
          password_hash: hashedPassword,
          role_id: role.id
        }
      });

      // Инициализируем баланс бонусов (по умолчанию 0)
      await tx.loyalty_balance.create({
        data: {
          user_id: user.id,
          balance: 0
        }
      });

      return user;
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role_id: newUser.role_id
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required' });
      return;
    }

    // Ищем пользователя и подтягиваем его роль
    const user = await prisma.users.findUnique({
      where: { username },
      include: { roles: true }
    });

    if (!user) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    // Сверяем введенный пароль с захешированным в базе
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    // Генерируем JWT-токен на 24 часа
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.roles?.role_name || 'client'
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.roles?.role_name || 'client'
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};