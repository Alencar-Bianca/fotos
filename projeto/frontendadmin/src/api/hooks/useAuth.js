import { useState } from 'react';
import { setCookie, getCookie } from '../utils/cookieUtils';
import { login as authLogin} from '../services/authService'; 
import { useNavigate } from 'react-router-dom';

const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!getCookie('token'));
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false); 
  const navigate = useNavigate();

  const login = async (formData) => {
    setLoading(true);
    try {
      const response = await authLogin(formData);  
      setCookie('token', response.data.access_token, 360);
      setIsAuthenticated(true);
      navigate('/admin/dashboard');
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Erro ao realizar login');
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('Erro de conexão. Verifique sua internet e tente novamente.');
      }
    } finally {
      setLoading(false); 
    }
  };

  return {
    isAuthenticated,
    login,
    error,
    loading, 
  };
};

export default useAuth;
