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

  // MODIFICADO: Retorna toda la respuesta del backend
  const login = async (user_name, password, userType = 'teacher') => {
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
          endpoint = '/api/users/login/teacher';
      }

      const response = await axios.post(`${url}${endpoint}`, { user_name, password });
      
      // MODIFICADO: Retornamos toda la respuesta
      const responseData = response.data;

      if (responseData.success) {
        setUser(responseData.user);
        sessionStorage.setItem('user', JSON.stringify(responseData.user));

        if (responseData.user.teacherid) {
          sessionStorage.setItem('teacherID', responseData.user.teacherid);
        }
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('userType', 'teacher');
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
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('teacherID');
    sessionStorage.removeItem('selectedClass');
    sessionStorage.removeItem('selectedClassName');
    sessionStorage.removeItem('schoolLevelID');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('userType');
    localStorage.removeItem('user');
    localStorage.removeItem('teacherID');
    localStorage.removeItem('selectedClass');
    localStorage.removeItem('isLoggedIn');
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