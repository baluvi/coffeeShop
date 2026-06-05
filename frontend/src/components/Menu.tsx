import React, { useState, useEffect } from 'react';
import { styles } from '../styles';

interface MenuProps {
  products: any[];
  categories: any[];
  userRole: string;
  loggedUser: string;
  loyaltyBalance: number;
  orderHistory: any[];
  archivedProducts: any[]; // Новое поле
  onLogout: () => void;
  onAddProduct: (categoryId: number, name: string, price: number) => Promise<void>;
  onDeleteProduct: (id: number) => Promise<void>;
  onUpdateProduct: (id: number, updatedData: any) => Promise<void>;
  onAddCategory: (name: string) => Promise<number | null>;
  onPlaceOrder: (items: { productId: number; quantity: number }[]) => Promise<void>;
  onArchiveProduct: (id: number) => Promise<void>; // Новое поле
  onRestoreProduct: (id: number) => Promise<void>; // Новое поле
}

export const Menu: React.FC<MenuProps> = ({ 
  products, 
  categories, 
  userRole, 
  loggedUser, 
  loyaltyBalance,
  orderHistory,
  archivedProducts,
  onLogout, 
  onAddProduct,
  onDeleteProduct,
  onUpdateProduct,
  onAddCategory,
  onPlaceOrder,
  onArchiveProduct,
  onRestoreProduct
}) => {
  // Состояния добавления товара
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false);

  // Состояния редактирования товара
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editIsAvailable, setEditIsAvailable] = useState<boolean>(true);

  // Состояние отображения архива
  const [showArchive, setShowArchive] = useState(false);

  // Состояние корзины (для клиентов)
  const [cart, setCart] = useState<{ product: any; quantity: number }[]>([]);

  useEffect(() => {
    if (categories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(categories[0].id.toString());
    }
  }, [categories, selectedCategoryId]);

  const handleCategorySelectChange = (value: string) => {
    if (value === 'NEW') {
      setIsCreatingNewCategory(true);
    } else {
      setIsCreatingNewCategory(false);
      setSelectedCategoryId(value);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let categoryId = Number(selectedCategoryId);

    if (isCreatingNewCategory) {
      if (!newCategoryName.trim()) {
        alert('Введите название новой категории');
        return;
      }
      const createdId = await onAddCategory(newCategoryName);
      if (createdId) {
        categoryId = createdId;
      } else {
        return;
      }
    }

    await onAddProduct(categoryId, newProductName, Number(newProductPrice));
    setNewProductName('');
    setNewProductPrice('');
    setNewCategoryName('');
    setIsCreatingNewCategory(false);
  };

  const startEditing = (product: any) => {
    setEditingId(product.id);
    setEditName(product.name);
    setEditPrice(product.price.toString());
    setEditCategoryId(product.category_id?.toString() || '');
    setEditIsAvailable(product.is_available);
  };

  const handleSaveEdit = async (id: number) => {
    await onUpdateProduct(id, {
      name: editName,
      price: Number(editPrice),
      categoryId: Number(editCategoryId),
      isAvailable: editIsAvailable
    });
    setEditingId(null);
  };

  // Функции корзины
  const addToCart = (product: any) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    const orderItems = cart.map(item => ({
      productId: item.product.id,
      quantity: item.quantity
    }));

    await onPlaceOrder(orderItems);
    setCart([]);
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  };

  const isEmployee = userRole === 'admin' || userRole === 'barista';

  return (
    <div style={styles.menuContainer}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
        <div>
          <h2>📋 Меню кофейни</h2>
          <p style={{ margin: 0, color: '#555' }}>
            Вы вошли как: <strong>{loggedUser}</strong> (Роль: <em>{userRole}</em>)
          </p>
        </div>
        <button style={styles.logoutButton} onClick={onLogout}>Выйти</button>
      </div>

      <div style={styles.grid}>
        {/* Левая колонка: Таблица меню */}
        <div style={styles.menuList}>
          <h3>Ассортимент напитков и блюд:</h3>
          {products.length === 0 ? (
            <p>Загрузка товаров...</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Название</th>
                  <th style={styles.th}>Категория</th>
                  <th style={styles.th}>Цена</th>
                  <th style={styles.th}>Статус</th>
                  <th style={styles.th}>Действия</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => {
                  const isEditing = editingId === product.id;
                  return (
                    <tr key={product.id}>
                      {isEditing ? (
                        <>
                          <td style={styles.td}>
                            <input type="text" value={editName} onChange={e => setEditName(e.target.value)} style={{ ...styles.input, padding: '5px', fontSize: '14px' }} />
                          </td>
                          <td style={styles.td}>
                            <select value={editCategoryId} onChange={e => setEditCategoryId(e.target.value)} style={{ ...styles.input, padding: '5px', fontSize: '14px' }}>
                              {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                              ))}
                            </select>
                          </td>
                          <td style={styles.td}>
                            <input type="number" value={editPrice} onChange={e => setEditPrice(e.target.value)} style={{ ...styles.input, padding: '5px', width: '80px', fontSize: '14px' }} />
                          </td>
                          <td style={styles.td}>
                            <select value={editIsAvailable ? 'true' : 'false'} onChange={e => setEditIsAvailable(e.target.value === 'true')} style={{ ...styles.input, padding: '5px', fontSize: '14px' }}>
                              <option value="true">✅ Доступен</option>
                              <option value="false">❌ Нет</option>
                            </select>
                          </td>
                          <td style={styles.td}>
                            <button style={styles.saveButton} onClick={() => handleSaveEdit(product.id)}>Сохранить</button>
                            <button style={styles.cancelButton} onClick={() => setEditingId(null)}>Отмена</button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td style={styles.td}>{product.name}</td>
                          <td style={styles.td}>{product.categories?.name || 'Без категории'}</td>
                          <td style={styles.td}>{product.price} руб.</td>
                          <td style={styles.td}>{product.is_available ? '✅ Доступен' : '❌ Нет'}</td>
                          <td style={styles.td}>
                            {isEmployee ? (
                              <>
                                <button style={styles.editButton} onClick={() => startEditing(product)}>Ред.</button>
                                <button style={{ ...styles.editButton, backgroundColor: '#337ab7' }} onClick={() => onArchiveProduct(product.id)}>В архив</button>
                                <button style={styles.deleteButton} onClick={() => onDeleteProduct(product.id)}>Удалить</button>
                              </>
                            ) : (
                              <button 
                                style={{ ...styles.saveButton, backgroundColor: product.is_available ? '#5cb85c' : '#ccc', cursor: product.is_available ? 'pointer' : 'not-allowed' }} 
                                onClick={() => addToCart(product)}
                                disabled={!product.is_available}
                              >
                                {product.is_available ? '🛒 В корзину' : 'Нет в наличии'}
                              </button>
                            )}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* АРХИВ ТОВАРОВ (Отображается только Админу / Бариста по нажатию кнопки) */}
          {isEmployee && (
            <div style={{ marginTop: '25px', paddingTop: '15px', borderTop: '1px solid #eee' }}>
              <button 
                style={{ ...styles.button, backgroundColor: showArchive ? '#777' : '#337ab7', padding: '8px 15px', fontSize: '14px' }}
                onClick={() => setShowArchive(!showArchive)}
              >
                {showArchive ? '📁 Скрыть архив товаров' : '📂 Показать архив товаров'}
              </button>
              
              {showArchive && (
                <div style={{ marginTop: '15px' }}>
                  <h4 style={{ color: '#777', margin: '0 0 10px 0' }}>📂 Архивированные позиции меню:</h4>
                  {archivedProducts.length === 0 ? (
                    <p style={{ fontStyle: 'italic', color: '#777', fontSize: '13px' }}>В архиве пока нет скрытых товаров.</p>
                  ) : (
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>Название</th>
                          <th style={styles.th}>Категория</th>
                          <th style={styles.th}>Цена</th>
                          <th style={styles.th}>Действия</th>
                        </tr>
                      </thead>
                      <tbody>
                        {archivedProducts.map(product => (
                          <tr key={product.id}>
                            <td style={styles.td}>{product.name}</td>
                            <td style={styles.td}>{product.categories?.name || 'Без категории'}</td>
                            <td style={styles.td}>{product.price} руб.</td>
                            <td style={styles.td}>
                              <button 
                                style={{ ...styles.saveButton, backgroundColor: '#5cb85c' }} 
                                onClick={() => onRestoreProduct(product.id)}
                              >
                                ⏪ Восстановить из архива
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Правая колонка: Либо форма добавления товара (персонал), либо КОРЗИНА + ЛИЧНЫЙ КАБИНЕТ (клиент) */}
        <div style={styles.menuForm}>
          {isEmployee ? (
            <>
              <h3>➕ Добавить новый товар</h3>
              <form onSubmit={handleAddSubmit} style={styles.form}>
                <label>Название товара:</label>
                <input type="text" placeholder="Например, Эспрессо" value={newProductName} onChange={e => setNewProductName(e.target.value)} style={styles.input} required />
                <label>Цена (руб.):</label>
                <input type="number" placeholder="Например, 120" value={newProductPrice} onChange={e => setNewProductPrice(e.target.value)} style={styles.input} required />
                <label>Категория меню:</label>
                <select value={isCreatingNewCategory ? 'NEW' : selectedCategoryId} onChange={e => handleCategorySelectChange(e.target.value)} style={styles.input}>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  <option value="NEW">➕ [Создать новую категорию...]</option>
                </select>
                {isCreatingNewCategory && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '5px' }}>
                    <label style={{ color: '#d9534f' }}>Название новой категории:</label>
                    <input type="text" placeholder="Например, Чай, Выпечка" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} style={{ ...styles.input, borderColor: '#d9534f' }} required />
                  </div>
                )}
                <button type="submit" style={styles.button}>Добавить в меню</button>
              </form>
            </>
          ) : (
            <div>
              {/* БАЛАНС БОНУСОВ КЛИЕНТА */}
              <div style={{ backgroundColor: '#6f4e37', color: '#fff', padding: '15px', borderRadius: '6px', marginBottom: '20px', textAlign: 'center' }}>
                <h4 style={{ margin: 0, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>⭐ Ваши Бонусные Баллы</h4>
                <div style={{ fontSize: '28px', fontWeight: 'bold', margin: '5px 0' }}>{loyaltyBalance} баллов</div>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>(1 балл = 1 рубль кэшбэка)</div>
              </div>

              {/* КОРЗИНА КЛИЕНТА */}
              <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '5px' }}>🛒 Ваша корзина</h3>
              {cart.length === 0 ? (
                <p style={{ color: '#777', fontStyle: 'italic', fontSize: '14px' }}>Корзина пуста. Добавьте товары слева.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '10px' }}>
                  <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
                    {cart.map(item => (
                      <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '14px' }}>
                        <div>
                          <strong>{item.product.name}</strong> x {item.quantity}
                          <div style={{ fontSize: '12px', color: '#777' }}>{Number(item.product.price) * item.quantity} руб.</div>
                        </div>
                        <button style={{ ...styles.deleteButton, padding: '3px 7px', fontSize: '11px' }} onClick={() => removeFromCart(item.product.id)}>Удалить</button>
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Итого к оплате:</span>
                    <span style={{ color: '#6f4e37' }}>{calculateTotal()} руб.</span>
                  </div>
                  <button style={styles.button} onClick={handleCheckout}>🚀 Оформить предзаказ</button>
                </div>
              )}

              {/* ИСТОРИЯ ЗАКАЗОВ КЛИЕНТА */}
              <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '5px', marginTop: '25px' }}>📜 История предзаказов</h3>
              {orderHistory.length === 0 ? (
                <p style={{ color: '#777', fontStyle: 'italic', fontSize: '14px' }}>Вы еще не совершали предзаказов.</p>
              ) : (
                <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                  {orderHistory.map(order => (
                    <div key={order.id} style={{ border: '1px solid #eee', padding: '10px', borderRadius: '4px', fontSize: '13px', backgroundColor: '#fff' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginBottom: '5px' }}>
                        <span>Заказ #{order.id}</span>
                        <span style={{ color: '#6f4e37' }}>{order.total_price} руб.</span>
                      </div>
                      <div style={{ color: '#777', fontSize: '11px', marginBottom: '5px' }}>
                        Дата: {new Date(order.created_at).toLocaleString()}
                      </div>
                      <div style={{ paddingLeft: '5px', borderLeft: '2px solid #6f4e37', color: '#555' }}>
                        {order.order_items.map((item: any) => (
                          <div key={item.id}>- {item.products?.name} (x{item.quantity})</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};