import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:3333',
});

// Anexa o token JWT armazenado em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@comanda:token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});