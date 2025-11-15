import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

export const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mantiene sesión al recargar
  useEffect(() => {
    const storedTeacher = localStorage.getItem('teacher');
    if (storedTeacher) {
      try {
        setTeacher(JSON.parse(storedTeacher));
      } catch (error) {
        console.error('Error parsing stored teacher:', error);
        localStorage.removeItem('teacher');
      }
    }
    setLoading(false);
  }, []);

  // Login del profesor
  const loginTeacher = async (user_name, password) => {
    try {
      console.log('🔄 Iniciando login para profesor...', { user_name });

      const response = await axios.post(`${url}/api/users/login`, {
        user_name,
        password
      });

      console.log('✅ Respuesta del servidor:', response.data);

      const userData = response.data;

      // Verificar que sea un profesor
      if (userData.user_type !== 'teacher') {
        return {
          success: false,
          error: 'Este portal es exclusivo para profesores'
        };
      }

      // Preparar datos del profesor
      const teacherData = {
        teacherid: userData.teacherid,
        userid: userData.userid,
        user_name: userData.user_name,
        name: userData.name,
        email: userData.email,
        major: userData.major,
        user_type: userData.user_type
      };

      console.log('📊 Datos del profesor preparados:', teacherData);

      // Guardar sesión
      setTeacher(teacherData);
      localStorage.setItem('teacher', JSON.stringify(teacherData));

      return { success: true, teacher: teacherData };
    } catch (error) {
      console.error('💥 Error en login:', error);
      console.error('📊 Response data:', error.response?.data);
      console.error('🔢 Status:', error.response?.status);
      
      return {
        success: false,
        error: error.response?.data?.error || 'Error de conexión o credenciales inválidas'
      };
    }
  };

  const logoutTeacher = () => {
    setTeacher(null);
    localStorage.removeItem('teacher');
  };

  const contextValue = {
    teacher,
    loginTeacher,
    logoutTeacher,
    loading,
    isAuthenticated: !!teacher,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;