import axios from 'axios';

export const TOKEN_KEY = '@comanda:token';
export const USUARIO_KEY = '@comanda:usuario';
export const SESSAO_EXPIRADA_EVENT = 'comanda:sessao-expirada';

// Por padrão usa o proxy do Vite (/api → backend). VITE_API_URL permite
// apontar direto para outra API, por exemplo em um deploy.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
});

// Anexa o token JWT armazenado em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token expirado ou inválido: avisa o AuthContext para encerrar a sessão
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const enviouToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && enviouToken) {
      window.dispatchEvent(new Event(SESSAO_EXPIRADA_EVENT));
    }
    return Promise.reject(error);
  },
);
