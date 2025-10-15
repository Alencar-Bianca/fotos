import axios from 'axios';
import { getCookie } from '../api/utils/cookieUtils';

const baseURL = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:8000/api' 
  : 'http://api-petz.bcdesenvolvimento.com/api';

export const baseURLStorage = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:8000/storage' 
  : 'http://api-petz.bcdesenvolvimento.com/storage/app/public';

const api = axios.create({
  baseURL: baseURL, 
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use(config => {
  const token = getCookie('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

api.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    if (error.response) {
      switch (error.response.status) {
        case 400:
          console.error('Requisição mal formatada');
          break;
        case 401:
          console.error('Não autorizado. Redirecionando para login...');
          break;
        case 403:
          console.error('Acesso negado');
          break;
        case 404:
          console.error('Recurso não encontrado');
          break;
        case 500:
          console.error('Erro no servidor');
          break;
        default:
          console.error('Ocorreu um erro:', error.response.data.message || 'Erro desconhecido');
      }
    } else if (error.request) {
      console.error('Erro na requisição: Sem resposta do servidor');
    } else {
      console.error('Erro ao configurar a requisição:', error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
