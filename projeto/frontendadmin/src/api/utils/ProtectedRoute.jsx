import React from 'react';
import { Navigate } from 'react-router-dom';
import { getCookie } from './cookieUtils';  

const isAuthenticated = () => {
  return getCookie('token') !== null;
};

const ProtectedRoute = ({ children, redirectToRoot }) => {
  if (redirectToRoot) {
    return isAuthenticated() ? <Navigate to="/admin/dashboard" /> : <Navigate to="/admin" />;
  }

  return isAuthenticated() ? children : <Navigate to="/admin" />;
};

export default ProtectedRoute;
