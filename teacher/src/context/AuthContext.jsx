import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext(null);

const AuthContextProvider = ({ children }) => {
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  // Estado de usuario autenticado
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mantiene la sesión al recargar la página
  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    setLoading(false);
  }, []);

  
  // Función para iniciar sesión
  const login = async (user_name, password) => {
    try {
      const response = await axios.post(`${url}/api/users/login`, { user_name, password });
      const userData = response.data;

      // Guarda en estado y en localStorage
      setUser(userData);
      sessionStorage.setItem('user', JSON.stringify(userData));

      return { success: true, user: userData };
    } catch (error) {
      console.error('Error en login:', error.response?.data || error.message);
      return { success: false, error: error.response?.data?.error || 'Error al iniciar sesión' };
    }
  };

  // Función para cerrar sesión
  const logout = () => {
    setUser(null);
    // Clear session storage (we use sessionStorage for session-specific data)
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('teacherID');
    sessionStorage.removeItem('selectedClass');
    sessionStorage.removeItem('selectedClassName');
    sessionStorage.removeItem('schoolLevelID');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('isLoggedIn');
    // Also clear possible localStorage fallbacks
    localStorage.removeItem('user');
    localStorage.removeItem('teacherID');
    localStorage.removeItem('selectedClass');
    localStorage.removeItem('isLoggedIn');
  };

  // Crear usuario (registro opcional)
  const register = async (user_name, password, user_type) => {
    try {
      const response = await axios.post(`${url}/api/users`, { user_name, password, user_type });
      return { success: true, user: response.data };
    } catch (error) {
      console.error('Error en registro:', error.response?.data || error.message);
      return { success: false, error: error.response?.data?.error || 'Error al registrar usuario' };
    }
  };

  // Comprobación rápida de autenticación
  const isAuthenticated = !!user;

  const contextValue = {
    user,
    login,
    logout,
    register,
    isAuthenticated,
    loading,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContextProvider;
