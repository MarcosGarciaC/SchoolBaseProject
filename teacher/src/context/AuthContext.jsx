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

  // Verificar autenticación al inicializar - CORREGIDO
  useEffect(() => {
    const initializeAuth = () => {
      try {
        console.log('🔄 Inicializando autenticación...');
        const storedTeacher = localStorage.getItem('teacher');
        
        if (storedTeacher) {
          const teacherData = JSON.parse(storedTeacher);
          
          // Verificación más robusta
          if (teacherData && teacherData.teacherid && teacherData.userid) {
            console.log('✅ Profesor cargado desde localStorage:', teacherData);
            setTeacher(teacherData);
          } else {
            console.warn('⚠️ Datos de profesor inválidos, limpiando...');
            localStorage.removeItem('teacher');
          }
        } else {
          console.log('ℹ️ No hay sesión activa en localStorage');
        }
      } catch (error) {
        console.error('💥 Error inicializando autenticación:', error);
        localStorage.removeItem('teacher');
      } finally {
        // QUITAR EL setTimeout - esto es crucial
        setLoading(false);
        console.log('🏁 Inicialización de autenticación completada');
      }
    };

    initializeAuth();
  }, []); // ← Array de dependencias vacío para que solo se ejecute una vez

  // Login del profesor
  const loginTeacher = async (user_name, password) => {
    try {
      console.log('🔄 Iniciando login para profesor...', { user_name });
      setLoading(true);

      const response = await axios.post(`${url}/api/users/login`, {
        user_name,
        password
      });

      console.log('✅ Respuesta del servidor:', response.data);

      const userData = response.data;

      // Verificar que sea un profesor
      if (userData.user_type !== 'teacher') {
        setLoading(false);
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
        user_type: userData.user_type,
        userId: userData.userid,
        teacherId: userData.teacherid
      };

      console.log('📊 Datos del profesor preparados:', teacherData);

      // Guardar sesión - PRIMERO localStorage, LUEGO estado
      localStorage.setItem('teacher', JSON.stringify(teacherData));
      setTeacher(teacherData);
      
      setLoading(false);
      return { success: true, teacher: teacherData };
      
    } catch (error) {
      console.error('💥 Error en login:', error);
      setLoading(false);
      return {
        success: false,
        error: error.response?.data?.error || 'Error de conexión o credenciales inválidas'
      };
    }
  };

  // Logout
  const logoutTeacher = () => {
    console.log('🚪 Cerrando sesión...');
    
    // Limpiar en orden inverso: primero estado, luego almacenamiento
    setTeacher(null);
    localStorage.removeItem('teacher');
    
    console.log('✅ Sesión cerrada correctamente');
  };

  const contextValue = {
    // Estado
    teacher,
    loading,
    
    // Autenticación
    loginTeacher,
    logoutTeacher,
    isAuthenticated: !!teacher,
    
    // Compatibilidad
    user: teacher,
    userId: teacher?.userid,
    teacherId: teacher?.teacherid
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;