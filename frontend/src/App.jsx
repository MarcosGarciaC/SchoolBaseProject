import { Route, Routes, Navigate, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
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

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem('isLoggedIn') === 'true'
  );

  const navigate = useNavigate();

  // 👇 Escucha cambios manuales en localStorage (por si se cierra sesión desde otro componente)
  useEffect(() => {
    const handleStorageChange = () => {
      setIsLoggedIn(localStorage.getItem('isLoggedIn') === 'true');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // 👇 Maneja el cierre de sesión
  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    setIsLoggedIn(false);
    navigate('/login');
  };

  return (
    <div className="app">
      {isLoggedIn && <Header onLogout={handleLogout} />}
      <div className="app-layout">
        {isLoggedIn && <Sidebar />}
        <main className="app-content">
          <Routes>
            <Route
              path="/login"
              element={
                isLoggedIn ? (
                  <Navigate to="/" replace />
                ) : (
                  <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />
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
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
