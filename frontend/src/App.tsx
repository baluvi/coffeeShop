import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { styles } from './styles';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { Menu } from './components/Menu';

type View = 'login' | 'register' | 'menu';

export default function App() {
  const [view, setView] = useState<View>('login');
  
  // Состояния полей ввода
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [roleName, setRoleName] = useState('client');

  // Данные авторизованного пользователя
  const [userRole, setUserRole] = useState<string>('client');
  const [loggedUser, setLoggedUser] = useState<string>('');
  const [loggedUserId, setLoggedUserId] = useState<number | null>(null);

  // Бонусы и история заказов (для клиентов)
  const [loyaltyBalance, setLoyaltyBalance] = useState<number>(0);
  const [orderHistory, setOrderHistory] = useState<any[]>([]);

  // Архивированные товары (для персонала)
  const [archivedProducts, setArchivedProducts] = useState<any[]>([]);

  // Состояния данных из API
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  // Загружаем данные меню при переходе на экран меню
  useEffect(() => {
    if (view === 'menu') {
      fetchMenuData();
      if (userRole === 'client' && loggedUserId) {
        fetchUserData(loggedUserId);
      }
      if (userRole === 'admin' || userRole === 'barista') {
        fetchArchivedData(); // подтягиваем архив для персонала
      }
    }
  }, [view, userRole, loggedUserId]);

  const fetchMenuData = async () => {
    try {
      const prodRes = await axios.get('http://localhost:3000/api/menu/products');
      const catRes = await axios.get('http://localhost:3000/api/menu/categories');
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error('Ошибка загрузки данных меню:', err);
    }
  };

  // Получить архивированные товары
  const fetchArchivedData = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/menu/products/archived');
      setArchivedProducts(res.data);
    } catch (err) {
      console.error('Ошибка загрузки архива:', err);
    }
  };

  // Получить бонусы и историю покупок конкретного пользователя
  const fetchUserData = async (userId: number) => {
    try {
      const loyaltyRes = await axios.get(`http://localhost:3000/api/orders/loyalty/${userId}`);
      const historyRes = await axios.get(`http://localhost:3000/api/orders/history/${userId}`);
      setLoyaltyBalance(loyaltyRes.data.balance || 0);
      setOrderHistory(historyRes.data);
    } catch (err) {
      console.error('Ошибка загрузки данных пользователя:', err);
    }
  };

  // Метод регистрации
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3000/api/auth/register', {
        username,
        email,
        password,
        roleName
      });
      alert('Регистрация прошла успешно! Теперь вы можете войти.');
      setView('login');
      setPassword('');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка регистрации');
    }
  };

  // Метод входа
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:3000/api/auth/login', {
        username,
        password
      });
      alert('Вход выполнен успешно!');
      setLoggedUserId(res.data.user.id);
      setLoggedUser(res.data.user.username);
      setUserRole(res.data.user.role);
      setView('menu');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Неверный логин или пароль');
    }
  };

  // Метод добавления нового товара
  const handleAddProduct = async (categoryId: number, name: string, price: number) => {
    try {
      await axios.post('http://localhost:3000/api/menu/products', {
        categoryId,
        name,
        price
      });
      alert('Товар добавлен в меню!');
      fetchMenuData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка при добавлении');
    }
  };

  // Метод создания новой категории
  const handleAddCategory = async (name: string): Promise<number | null> => {
    try {
      const res = await axios.post('http://localhost:3000/api/menu/categories', { name });
      return res.data.id;
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка создания категории');
      return null;
    }
  };

  // Метод обновления товара
  const handleUpdateProduct = async (id: number, updatedData: any) => {
    try {
      await axios.put(`http://localhost:3000/api/menu/products/${id}`, updatedData);
      alert('Товар успешно изменен!');
      fetchMenuData();
      fetchArchivedData(); // На всякий случай обновляем архив
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка при обновлении товара');
    }
  };

  // Метод перемещения в архив
  const handleArchiveProduct = async (id: number) => {
    const confirmArchive = window.confirm('Вы уверены, что хотите убрать этот товар в архив? Он скроется от клиентов.');
    if (!confirmArchive) return;

    try {
      await axios.put(`http://localhost:3000/api/menu/products/${id}`, { isArchived: true });
      alert('Товар скрыт в архив!');
      fetchMenuData(); // обновляем витрину
      fetchArchivedData(); // обновляем архив
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка при архивации');
    }
  };

  // Метод восстановления из архива
  const handleRestoreProduct = async (id: number) => {
    try {
      await axios.put(`http://localhost:3000/api/menu/products/${id}`, { isArchived: false });
      alert('Товар успешно возвращен на витрину!');
      fetchMenuData(); // возвращаем в меню
      fetchArchivedData(); // убираем из архива
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка при восстановлении');
    }
  };

  // Метод удаления товара
  const handleDeleteProduct = async (id: number) => {
    const confirmDelete = window.confirm('Вы уверены, что хотите удалить товар?');
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:3000/api/menu/products/${id}`);
      alert('Товар удален!');
      fetchMenuData();
      fetchArchivedData(); // На случай если удаляли из архива
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка при удалении');
    }
  };

  // Метод оформления заказа
  const handlePlaceOrder = async (items: { productId: number; quantity: number }[]) => {
    try {
      await axios.post('http://localhost:3000/api/orders', {
        userId: loggedUserId,
        items
      });
      alert('🚀 Предзаказ оформлен! Бариста уже готовит его.');

      setTimeout(() => {
        if (loggedUserId) {
          fetchUserData(loggedUserId);
        }
      }, 1000);

    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка оформления заказа');
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>☕ Кофейня Pre-Order</h1>
        <p style={{ margin: 0 }}>Микросервисное веб-приложение</p>
      </header>

      {view === 'login' && (
        <Login 
          username={username}
          setUsername={setUsername}
          password={password}
          setPassword={setPassword}
          onSubmit={handleLogin}
          onNavigateToRegister={() => setView('register')}
        />
      )}

      {view === 'register' && (
        <Register 
          username={username}
          setUsername={setUsername}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          roleName={roleName}
          setRoleName={setRoleName}
          onSubmit={handleRegister}
          onNavigateToLogin={() => setView('login')}
        />
      )}

      {view === 'menu' && (
        <Menu 
          products={products}
          categories={categories}
          userRole={userRole}
          loggedUser={loggedUser}
          loyaltyBalance={loyaltyBalance}
          orderHistory={orderHistory}
          archivedProducts={archivedProducts} // Передаем архив
          onLogout={() => {
            setView('login');
            setUserRole('client');
            setLoggedUserId(null);
            setLoggedUser('');
            setLoyaltyBalance(0);
            setOrderHistory([]);
            setArchivedProducts([]);
            setUsername('');
            setPassword('');
          }}
          onAddProduct={handleAddProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateProduct={handleUpdateProduct}
          onAddCategory={handleAddCategory}
          onPlaceOrder={handlePlaceOrder}
          onArchiveProduct={handleArchiveProduct} // Передаем архивацию
          onRestoreProduct={handleRestoreProduct} // Передаем восстановление
        />
      )}
    </div>
  );
}