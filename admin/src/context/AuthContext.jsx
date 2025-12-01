import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext(null);

const AuthContextProvider = ({ children }) => {
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing stored user:', error);
        sessionStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  // MODIFICADO: La función login ahora retorna la respuesta completa del backend
  const login = async (user_name, password, userType = 'admin') => {
    try {
      let endpoint = '';
      
      switch (userType) {
        case 'student':
          endpoint = '/api/users/login/student';
          break;
        case 'teacher':
          endpoint = '/api/users/login/teacher';
          break;
        case 'admin':
          endpoint = '/api/users/login/admin';
          break;
        default:
          endpoint = '/api/users/login/admin';
      }

      const response = await axios.post(`${url}${endpoint}`, { user_name, password });
      
      // MODIFICADO: Retornamos toda la respuesta del backend, no solo success/user/message
      const responseData = response.data;

      if (responseData.success) {
        setUser(responseData.user);
        sessionStorage.setItem('user', JSON.stringify(responseData.user));
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('userType', userType);
      }

      // Retornamos toda la respuesta para que el componente maneje la seguridad
      return responseData;

    } catch (error) {
      console.error('Error en login:', error.response?.data || error.message);
      
      // MODIFICADO: Retornamos el error completo del backend si existe
      if (error.response?.data) {
        return error.response.data;
      }
      
      return { 
        success: false, 
        error: error.response?.data?.error || 'Error al iniciar sesión' 
      };
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('userType');
    sessionStorage.removeItem('teacherID');
    sessionStorage.removeItem('adminID');
  };

  const isAuthenticated = !!user;

  const contextValue = {
    user,
    login,
    logout,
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