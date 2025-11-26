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

  // Función para iniciar sesión
  const login = async (user_name, password, userType = 'teacher') => {
    try {
      let endpoint = '';
      
      // Determinar el endpoint según el tipo de usuario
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
          endpoint = '/api/users/login/teacher';
      }

      const response = await axios.post(`${url}${endpoint}`, { user_name, password });
      
      // La respuesta del backend tiene estructura: { success: true, user: userData, message: "..." }
      const { success, user: userData, message } = response.data;

      if (!success) {
        return { 
          success: false, 
          error: message || 'Error en el login' 
        };
      }

      // Guarda en estado y en sessionStorage
      setUser(userData);
      sessionStorage.setItem('user', JSON.stringify(userData));

      // Guardar información específica del teacher
      if (userData.teacherid) {
        sessionStorage.setItem('teacherID', userData.teacherid);
      }
      sessionStorage.setItem('isLoggedIn', 'true');
      sessionStorage.setItem('userType', 'teacher');

      return { 
        success: true, 
        user: userData,
        message 
      };
    } catch (error) {
      console.error('Error en login:', error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Error al iniciar sesión' 
      };
    }
  };

  // Función para cerrar sesión
  const logout = () => {
    setUser(null);
    // Clear session storage
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('teacherID');
    sessionStorage.removeItem('selectedClass');
    sessionStorage.removeItem('selectedClassName');
    sessionStorage.removeItem('schoolLevelID');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('userType');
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

  // Helper functions para acceder a datos específicos del teacher
  const getUserType = () => user?.user_type;
  const getUserId = () => user?.userid;
  const getTeacherId = () => user?.teacherid;
  const getUserName = () => user?.name || user?.user_name;
  const getTeacherEmail = () => user?.email;
  const getTeacherMajor = () => user?.major;

  const contextValue = {
    user,
    login,
    logout,
    register,
    isAuthenticated,
    loading,
    getUserType,
    getUserId,
    getTeacherId,
    getUserName,
    getTeacherEmail,
    getTeacherMajor,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContextProvider;