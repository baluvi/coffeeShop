import React from 'react';
import { styles } from '../styles';

interface RegisterProps {
  username: string;
  setUsername: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  roleName: string;
  setRoleName: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onNavigateToLogin: () => void;
}

export const Register: React.FC<RegisterProps> = ({
  username, setUsername, email, setEmail, password, setPassword, roleName, setRoleName, onSubmit, onNavigateToLogin
}) => {
  return (
    <div style={styles.card}>
      <h2>Регистрация нового пользователя</h2>
      <form onSubmit={onSubmit} style={styles.form}>
        <input 
          type="text" 
          placeholder="Имя пользователя (Логин)" 
          value={username} 
          onChange={e => setUsername(e.target.value)} 
          style={styles.input}
          required
        />
        <input 
          type="email" 
          placeholder="E-mail" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          style={styles.input}
        />
        <input 
          type="password" 
          placeholder="Пароль" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          style={styles.input}
          required
        />
        <select 
          value={roleName} 
          onChange={e => setRoleName(e.target.value)} 
          style={styles.input}
        >
          <option value="client">Клиент</option>
          <option value="barista">Бариста</option>
          <option value="admin">Администратор</option>
        </select>
        <button type="submit" style={styles.button}>Создать аккаунт</button>
      </form>
      <p style={styles.footerText}>
        Уже есть аккаунт?{' '}
        <span style={styles.link} onClick={onNavigateToLogin}>Войти</span>
      </p>
    </div>
  );
};