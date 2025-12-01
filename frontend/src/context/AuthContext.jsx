import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext(null);

const AuthContextProvider = ({ children }) => {
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  // MODIFICADO: Función login corregida para student
  const login = async (user_name, password, userType = 'student') => {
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
          endpoint = '/api/users/login/student';
      }

      const response = await axios.post(`${url}${endpoint}`, { user_name, password });
      
      // MODIFICADO: Retornamos toda la respuesta
      const responseData = response.data;

      if (responseData.success) {
        setUser(responseData.user);
        
        // GUARDAR EN LOCALSTORAGE CORRECTAMENTE
        localStorage.setItem('user', JSON.stringify(responseData.user));
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userType', 'student');
        
        // Guardar studentID si está disponible
        if (responseData.user.studentid) {
          localStorage.setItem('studentID', responseData.user.studentid);
        }
        
        // Guardar información del tutor si existe
        if (responseData.user.tutor) {
          localStorage.setItem('tutorInfo', JSON.stringify(responseData.user.tutor));
        }
      }

      return responseData;

    } catch (error) {
      console.error('Error en login:', error.response?.data || error.message);
      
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
    localStorage.removeItem('user');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('studentID');
    localStorage.removeItem('tutorInfo');
    localStorage.removeItem('userType');
  };

  const register = async (user_name, password, user_type) => {
    try {
      const response = await axios.post(`${url}/api/users`, { user_name, password, user_type });
      return { success: true, user: response.data };
    } catch (error) {
      console.error('Error en registro:', error.response?.data || error.message);
      return { success: false, error: error.response?.data?.error || 'Error al registrar usuario' };
    }
  };

  const isAuthenticated = !!user;

  const getUserType = () => user?.user_type;
  const getUserId = () => user?.userid;
  const getStudentId = () => user?.studentid;
  const getTeacherId = () => user?.teacherid;
  const getUserName = () => user?.name || user?.user_name;

  const contextValue = {
    user,
    login,
    logout,
    register,
    isAuthenticated,
    loading,
    getUserType,
    getUserId,
    getStudentId,
    getTeacherId,
    getUserName,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContextProvider;