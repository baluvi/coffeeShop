import React from 'react';

export const styles: { [key: string]: React.CSSProperties } = {
  container: {
    fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
    backgroundColor: '#f5f5f5',
    minHeight: '100vh',
    padding: '20px',
    boxSizing: 'border-box'
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
    borderBottom: '2px solid #ddd',
    paddingBottom: '15px'
  },
  card: {
    backgroundColor: '#fff',
    maxWidth: '400px',
    margin: '0 auto',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  },
  menuContainer: {
    backgroundColor: '#fff',
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '15px'
  },
  input: {
    padding: '10px',
    fontSize: '16px',
    borderRadius: '4px',
    border: '1px solid #ccc',
    outline: 'none'
  },
  button: {
    padding: '12px',
    fontSize: '16px',
    backgroundColor: '#6f4e37', // Кофейный цвет
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  logoutButton: {
    padding: '8px 15px',
    backgroundColor: '#d9534f',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  footerText: {
    textAlign: 'center',
    marginTop: '15px',
    fontSize: '14px'
  },
  link: {
    color: '#6f4e37',
    textDecoration: 'underline',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  grid: {
    display: 'flex',
    gap: '30px',
    marginTop: '20px',
    flexWrap: 'wrap'
  },
  menuList: {
    flex: '2',
    minWidth: '300px'
  },
  menuForm: {
    flex: '1',
    minWidth: '250px',
    backgroundColor: '#fafafa',
    padding: '15px',
    borderRadius: '6px',
    border: '1px solid #eee'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '10px'
  },
  th: {
    textAlign: 'left',
    padding: '10px',
    borderBottom: '2px solid #ddd',
    backgroundColor: '#f2f2f2'
  },
  td: {
    padding: '10px',
    borderBottom: '1px solid #eee'
  },
  deleteButton: {
    padding: '5px 10px',
    backgroundColor: '#d9534f',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  editButton: {
    padding: '5px 10px',
    backgroundColor: '#f0ad4e', // оранжевая кнопка
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    marginRight: '5px'
  },
  saveButton: {
    padding: '5px 10px',
    backgroundColor: '#5cb85c', // зеленая кнопка
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    marginRight: '5px'
  },
  cancelButton: {
    padding: '5px 10px',
    backgroundColor: '#777777', // серая кнопка
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
  }
};
