import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useEffect, useContext } from 'react'
import './App.css'

// Components
import Sidebar from './components/Sidebar/sidebar.jsx'
import DashboardPage from './Pages/DashboardPage/DashboardPage.jsx'
import Header from './components/Header/Header.jsx'
import StudentsPage from './Pages/StudentsPage/StudentsPage.jsx'
import AssignmentPage from './Pages/AssignmentPage/AssignmentPage.jsx'
import ClassSelectionPage from './Pages/ClassSelectionPage/ClassSelectionPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import ProtectedRouteLogin from './components/ProtectedRouteLogin.jsx'
import LoginPage from './Pages/LoginPage/LoginPage.jsx'
import { AuthContext } from './context/AuthContext.jsx'

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, loading } = useContext(AuthContext);

  
  useEffect(() => {
    // Solo redirigir si el usuario está autenticado pero no tiene clase seleccionada
    if (isAuthenticated) {
      const selectedClass = sessionStorage.getItem('selectedClass');
      if (!selectedClass && location.pathname !== '/select-class') {
        navigate('/select-class', { replace: true });
      }
    }
  }, [navigate, location, isAuthenticated]);

  // Verifica si estamos en la página de selección de clase o login
  const isClassSelection = location.pathname === '/select-class';
  const isLoginPage = location.pathname === '/login';
  

  // Si está cargando, mostrar loading
  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Mostrar Sidebar y Header solo si está autenticado y NO está en login/select-class */}
      {isAuthenticated && !isClassSelection && !isLoginPage && <Sidebar />}
      <div className="main-area">
        {isAuthenticated && !isClassSelection && !isLoginPage && <Header />}
        <div className="content">
          <Routes>
            {/* Ruta de login - redirige al dashboard si ya está autenticado */}
            <Route 
              path='/login' 
              element={
                isAuthenticated ? <Navigate to='/' replace /> : <LoginPage />
              } 
            />
            
            {/* Ruta de selección de clase - solo accesible si está autenticado */}
            <Route 
              path='/select-class' 
              element={
                isAuthenticated ? <ClassSelectionPage /> : <Navigate to='/login' replace />
              } 
            />
            
            {/* Rutas protegidas */}
            <Route
              path='/'
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/students'
              element={
                <ProtectedRoute>
                  <StudentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/assignments'
              element={
                <ProtectedRoute>
                  <AssignmentPage />
                </ProtectedRoute>
              }
            />
            
            {/* Ruta por defecto - redirige según autenticación */}
            <Route 
              path='*' 
              element={
                isAuthenticated ? <Navigate to='/' replace /> : <Navigate to='/login' replace />
              } 
            />
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default App