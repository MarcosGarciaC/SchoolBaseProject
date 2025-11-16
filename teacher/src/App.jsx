import React from 'react';
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext"; // ← Usar useAuth
import LoginPage from "./Pages/LoginPage/LoginPage";
import DashboardPage from "./Pages/DashboardPage/DashboardPage";
import StudentsPage from "./Pages/StudentsPage/StudentsPage";
import AssignmentPage from "./Pages/AssignmentPage/AssignmentPage";
import SubjectSelectionPage from "./Pages/SubjectSelectionPage/SubjectSelectionPage";
import MainLayout from "./Pages/MainLayout/MainLayout";
import Sidebar from "./components/Sidebar/sidebar";
import './App.css';

function App() {
  const { isAuthenticated, loading } = useAuth();

  const devMode = false; // Cambiar a true para entrar sin loguear

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="app">
      {/* Sidebar visible solo cuando hay una asignatura seleccionada */}
      {(isAuthenticated || devMode) && window.location.pathname !== '/teacher/subjects' && <Sidebar />}
      
      <div className={`main-area ${(isAuthenticated || devMode) ? 'with-sidebar' : 'without-sidebar'}`}>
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

export default App;