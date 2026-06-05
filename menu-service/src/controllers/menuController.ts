import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';
import prisma from '../prisma';

// Получить все категории меню (Кофе, Десерты и т.д.)
export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.categories.findMany({
      orderBy: { name: 'asc' }
    });
    res.status(200).json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Получить все товары с возможностью фильтрации по categoryId (возвращаем только НЕАРХИВИРОВАННЫЕ)
export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId } = req.query;

    const products = await prisma.products.findMany({
      where: {
        is_archived: false, // Показываем только активные товары кофейни
        category_id: categoryId ? Number(categoryId) : undefined
      },
      include: { categories: true },
      orderBy: { name: 'asc' }
    });

    res.status(200).json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Получить список архивированных товаров (только для сотрудников)
export const getArchivedProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const products = await prisma.products.findMany({
      where: {
        is_archived: true // Показываем только скрытые товары
      },
      include: { categories: true },
      orderBy: { name: 'asc' }
    });
    res.status(200).json(products);
  } catch (error) {
    console.error('Error fetching archived products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Добавить новый товар в меню
export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId, name, price, isAvailable } = req.body;

    if (!name || !price || !categoryId) {
      res.status(400).json({ error: 'Name, price, and categoryId are required' });
      return;
    }

    const newProduct = await prisma.products.create({
      data: {
        category_id: Number(categoryId),
        name,
        price: Number(price),
        is_available: isAvailable !== undefined ? isAvailable : true,
        is_archived: false // по умолчанию товар не архивирован
      }
    });

    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Переключить доступность товара (например, занести в стоп-лист)
export const updateAvailability = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    if (isAvailable === undefined) {
      res.status(400).json({ error: 'isAvailable status is required' });
      return;
    }

    const updatedProduct = await prisma.products.update({
      where: { id: Number(id) },
      data: { is_available: Boolean(isAvailable) }
    });

    res.status(200).json(updatedProduct);
  } catch (error) {
    console.error('Error updating product availability:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Удалить товар из меню (с защитой от удаления купленных товаров)
export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.products.delete({
      where: { id: Number(id) }
    });
    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);

    if (
      errorMsg.includes('RESTRICT') || 
      errorMsg.includes('order_items') || 
      errorMsg.includes('foreign key') ||
      errorMsg.includes('P2003')
    ) {
      res.status(400).json({ 
        error: 'Невозможно удалить товар, так как он содержится в совершенных заказах. Переведите его в статус "Нет в наличии" (в режиме редактирования) вместо удаления.' 
      });
      return;
    }
    
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Создать новую категорию меню
export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name } = req.body;
    if (!name) {
      res.status(400).json({ error: 'Category name is required' });
      return;
    }
    const newCategory = await prisma.categories.create({
      data: { name }
    });
    res.status(201).json(newCategory);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Обновить (редактировать) товар в меню
export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { categoryId, name, price, isAvailable, isArchived } = req.body;

    const updatedProduct = await prisma.products.update({
      where: { id: Number(id) },
      data: {
        category_id: categoryId ? Number(categoryId) : undefined,
        name: name !== undefined ? name : undefined,
        price: price !== undefined ? Number(price) : undefined,
        is_available: isAvailable !== undefined ? Boolean(isAvailable) : undefined,
        is_archived: isArchived !== undefined ? Boolean(isArchived) : undefined // Поддержка архивации
      }
    });
    res.status(200).json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};