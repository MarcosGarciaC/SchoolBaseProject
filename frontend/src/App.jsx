import { Route, Routes, Navigate, useNavigate } from 'react-router-dom';
import { useEffect, useState, useContext } from 'react';
import { AuthContext } from './context/AuthContext'; // Importa el contexto
import Header from './components/header/header';
import Sidebar from './components/Sidebar/Sidebar';
import StudentDashboard from './pages/StudentDashboard/StudentDashboard';
import TeachersPage from './pages/TeachersPage/TeachersPage';
import ClassAssignments from './pages/ClassAssignments/ClassAssignments';
import Assistances from './pages/Assistances/Assistances';
import PersonalInfo from './pages/PersonalInfo/PersonalInfo';
import LoginPage from './pages/LoginPage/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';
import Payments from './pages/Payments/Payments';

function App() {
  const { user, isAuthenticated } = useContext(AuthContext); // Usa el contexto de autenticación
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  // Usa el estado de autenticación del contexto en lugar de localStorage directamente
  const isLoggedIn = isAuthenticated || localStorage.getItem('isLoggedIn') === 'true';

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('studentID');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleLoginSuccess = () => {
    // Esta función fuerza un re-render cuando el login es exitoso
    // No necesitas hacer nada aquí porque el contexto ya actualizó el estado
  };

  return (
    <div className="app">
      {isLoggedIn && <Header onToggleSidebar={toggleSidebar} onLogout={handleLogout} />}
      <div className="app-layout">
        {isLoggedIn && (
          <>
            <Sidebar isOpen={isSidebarOpen} />
            {isSidebarOpen && (
              <div className="overlay" onClick={() => setIsSidebarOpen(false)} />
            )}
          </>
        )}
        <main className="app-content">
          <Routes>
            <Route
              path="/login"
              element={
                isLoggedIn ? (
                  <Navigate to="/" replace />
                ) : (
                  <LoginPage onLoginSuccess={handleLoginSuccess} />
                )
              }
            />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teachers"
              element={
                <ProtectedRoute>
                  <TeachersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignments"
              element={
                <ProtectedRoute>
                  <ClassAssignments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assistances"
              element={
                <ProtectedRoute>
                  <Assistances />
                </ProtectedRoute>
              }
            />
            <Route
              path="/personal-info"
              element={
                <ProtectedRoute>
                  <PersonalInfo />
                </ProtectedRoute>
              }
            />
            <Route
              path='/payments'
              element={
                <ProtectedRoute>
                  <Payments/>
                </ProtectedRoute>
              }
            />
           </Routes>

        </main>
      </div>
    </div>
  );
}

export default App;