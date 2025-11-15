import React from 'react';
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./Pages/LoginPage/LoginPage";
import DashboardPage from "./Pages/DashboardPage/DashboardPage";
import StudentsPage from "./Pages/StudentsPage/StudentsPage";
import AssignmentPage from "./Pages/AssignmentPage/AssignmentPage";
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
      {/* Sidebar visible cuando está autenticado o en modo desarrollo */}
      {(isAuthenticated || devMode) && <Sidebar />}
      
      <div className={`main-area ${(isAuthenticated || devMode) ? 'with-sidebar' : 'without-sidebar'}`}>
        <div className="content">
          <Routes>
            {/* Ruta de login */}
            <Route 
              path="/teacher/login" 
              element={
                devMode ? <Navigate to="/teacher/dashboard" /> : 
                !isAuthenticated ? <LoginPage /> : <Navigate to="/teacher/dashboard" />
              } 
            />
            
            {/* Rutas protegidas */}
            <Route 
              path="/teacher/dashboard" 
              element={
                devMode ? <DashboardPage /> :
                isAuthenticated ? <DashboardPage /> : <Navigate to="/teacher/login" />
              } 
            />
            
            <Route 
              path="/students" 
              element={
                devMode ? <StudentsPage /> :
                isAuthenticated ? <StudentsPage /> : <Navigate to="/teacher/login" />
              } 
            />
            
            <Route 
              path="/assignments" 
              element={
                devMode ? <AssignmentPage /> :
                isAuthenticated ? <AssignmentPage /> : <Navigate to="/teacher/login" />
              } 
            />
            
            {/* Ruta por defecto */}
            <Route 
              path="/" 
              element={
                <Navigate to={
                  devMode ? "/teacher/dashboard" : 
                  (isAuthenticated ? "/teacher/dashboard" : "/teacher/login")
                } />
              } 
            />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default App;