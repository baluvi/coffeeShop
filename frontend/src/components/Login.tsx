import React from 'react';
import { styles } from '../styles';

interface LoginProps {
  username: string;
  setUsername: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onNavigateToRegister: () => void;
}

export const Login: React.FC<LoginProps> = ({
  username, setUsername, password, setPassword, onSubmit, onNavigateToRegister
}) => {
  return (
    <div style={styles.card}>
      <h2>Вход в систему</h2>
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
          type="password" 
          placeholder="Пароль" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          style={styles.input}
          required
        />
        <button type="submit" style={styles.button}>Войти</button>
      </form>
      <p style={styles.footerText}>
        Нет аккаунта?{' '}
        <span style={styles.link} onClick={onNavigateToRegister}>Зарегистрироваться</span>
      </p>
    </div>
  );
};