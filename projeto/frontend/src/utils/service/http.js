import axios from 'axios';

const baseURL = import.meta.env.VITE_BASE_URL;

const apiClient = axios.create({
  baseURL: `${baseURL}/api/`,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchDados = async (rota) => {
  const token = localStorage.getItem('token');

  const config = {
    headers: {},
  };

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const response = await apiClient.get(rota, config);
  return response.data;
};


export const postDados = async (url, data, incluirToken = false) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (incluirToken) {
    const token = localStorage.getItem('accessToken');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const config = {
    headers,
  };

  try {
    const response = await apiClient.post(url, data, config);
    return response.data;
  } catch (error) {
    console.error('Erro na requisição POST:', error);
    throw error;
  }
};

  export const postDadosComArquivo = async (url, formData) => {
    try {
      const token = localStorage.getItem('accessToken');
      const headers = {
        'Content-Type': 'multipart/form-data',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await apiClient.post(url, formData, { headers });
      return response.data;
    } catch (error) {
      console.error('Erro na requisição POST com arquivo:', error);
      throw error;
    }
  };


export const deleteDados = async (url, incluirToken = false) => {
  try {
    const headers = {};
    if (incluirToken) {
      const token = localStorage.getItem('accessToken');
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await apiClient.delete(url, { headers });
    return response.data;
  } catch (error) {
    console.error('Erro na requisição DELETE:', error.response?.data?.message || error.message);
    throw error;
  }
};
