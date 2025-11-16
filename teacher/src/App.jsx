import React from 'react';
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./Pages/LoginPage/LoginPage";
import DashboardPage from "./Pages/DashboardPage/DashboardPage";
import StudentsPage from "./Pages/StudentsPage/StudentsPage";
import AssignmentPage from "./Pages/AssignmentPage/AssignmentPage";
import SubjectSelectionPage from "./Pages/SubjectSelectionPage/SubjectSelectionPage";
import MainLayout from "./Pages/MainLayout/MainLayout";
import Sidebar from "./components/Sidebar/sidebar";
import './App.css';

function AppContent() {
  const { isAuthenticated, loading, teacher } = useAuth();
  const location = useLocation();
  const devMode = false;

  // DEBUG: Verificar estado de autenticación
  console.log('🔐 Estado de autenticación en App:', { 
    isAuthenticated, 
    loading, 
    hasTeacher: !!teacher,
    teacherData: teacher,
    pathname: location.pathname 
  });

  // Mostrar loading solo durante la verificación inicial
  if (loading) {
    return (
      <div className="loading">
        <div>Cargando...</div>
        <small>Verificando sesión...</small>
      </div>
    );
  }

  // Determinar si mostrar Sidebar
  const showSidebar = (isAuthenticated || devMode) && 
                     !location.pathname.includes('/teacher/subjects') &&
                     !location.pathname.includes('/teacher/login');

  console.log('📋 Condiciones de renderizado:', {
    showSidebar,
    isAuthenticated,
    isSubjectsPage: location.pathname.includes('/teacher/subjects'),
    isLoginPage: location.pathname.includes('/teacher/login')
  });

  return (
    <div className="app">
      {/* Sidebar visible condicionalmente */}
      {showSidebar && <Sidebar />}
      
      <div className={`main-area ${showSidebar ? 'with-sidebar' : 'without-sidebar'}`}>
        <div className="content">
          <Routes>
            {/* Ruta de login */}
            <Route 
              path="/teacher/login" 
              element={
                devMode ? <Navigate to="/teacher/subjects" /> : 
                !isAuthenticated ? <LoginPage /> : <Navigate to="/teacher/subjects" />
              } 
            />
            
            {/* Ruta de selección de asignaturas */}
            <Route 
              path="/teacher/subjects" 
              element={
                devMode ? <SubjectSelectionPage /> :
                isAuthenticated ? <SubjectSelectionPage /> : <Navigate to="/teacher/login" />
              } 
            />
            
            {/* Rutas principales con layout (requieren asignatura seleccionada) */}
            <Route 
              path="/teacher/dashboard" 
              element={
                devMode ? <MainLayout /> :
                isAuthenticated ? <MainLayout /> : <Navigate to="/teacher/login" />
              } 
            />
            
            <Route 
              path="/teacher/students" 
              element={
                devMode ? <MainLayout /> :
                isAuthenticated ? <MainLayout /> : <Navigate to="/teacher/login" />
              } 
            />
            
            <Route 
              path="/teacher/assignments" 
              element={
                devMode ? <MainLayout /> :
                isAuthenticated ? <MainLayout /> : <Navigate to="/teacher/login" />
              } 
            />
            
            {/* Rutas legacy (redirigen al nuevo sistema) */}
            <Route 
              path="/students" 
              element={<Navigate to="/teacher/students" />} 
            />
            
            <Route 
              path="/assignments" 
              element={<Navigate to="/teacher/assignments" />} 
            />
            
            {/* Ruta por defecto */}
            <Route 
              path="/" 
              element={
                <Navigate to={
                  devMode ? "/teacher/subjects" : 
                  (isAuthenticated ? "/teacher/subjects" : "/teacher/login")
                } />
              } 
            />
            
            {/* Ruta catch-all */}
            <Route 
              path="*" 
              element={<Navigate to="/" />} 
            />
          </Routes>
        </div>
      </div>
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;