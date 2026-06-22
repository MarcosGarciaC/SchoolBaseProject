import {
  Route,
  Routes,
  Navigate,
  useNavigate,
  useLocation
} from 'react-router-dom';
import { useEffect, useState, useContext } from 'react';
import { AuthContext } from './context/AuthContext';

import Header from './components/header/header';
import Sidebar from './components/Sidebar/Sidebar';

import StudentDashboard from './pages/StudentDashboard/StudentDashboard';
import TeachersPage from './pages/TeachersPage/TeachersPage';
import ClassAssignments from './pages/ClassAssignments/ClassAssignments';
import Assistances from './pages/Assistances/Assistances';
import PersonalInfo from './pages/PersonalInfo/PersonalInfo';
import LoginPage from './pages/LoginPage/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import Payments from './pages/Payments/Payments';

import './App.css';

function App() {
  const { isAuthenticated } = useContext(AuthContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Estado de login desde contexto + fallback con localStorage
  const isLoggedIn =
    isAuthenticated || localStorage.getItem('isLoggedIn') === 'true';

  // Detecta si estás en la página de login
  const isLoginPage = location.pathname === '/login';

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('studentID');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleLoginSuccess = () => {};

  return (
    <div className="app">

      {/* Header solo si no estás en login */}
      {isLoggedIn && !isLoginPage && (
<Header
  onToggleSidebar={toggleSidebar}
  onLogout={handleLogout}
  isSidebarOpen={isSidebarOpen}
/>      )}

      <div className="app-layout">

        {/* Sidebar solo si no estás en login */}
        {isLoggedIn && !isLoginPage && (
          <>
            <Sidebar isOpen={isSidebarOpen} />

            {isSidebarOpen && (
              <div
                className="overlay"
                onClick={() => setIsSidebarOpen(false)}
              />
            )}
          </>
        )}

        {/* Contenido principal */}
        <main className={`app-content ${isLoginPage ? 'no-sidebar' : ''}`}>
          <Routes>

            {/* LOGIN */}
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

            {/* RUTAS PROTEGIDAS */}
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
              path="/payments"
              element={
                <ProtectedRoute>
                  <Payments />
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
