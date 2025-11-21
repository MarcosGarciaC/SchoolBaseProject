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
  const location = useLocation(); // <--- detecta la ruta actual
  const { isAuthenticated, loading } = useContext(AuthContext);

  useEffect(() => {
    const selectedClass = localStorage.getItem('selectedClass');
    if (!selectedClass && location.pathname !== '/select-class') {
      navigate('/select-class', { replace: true });
    }
  }, [navigate, location]);

  // Verifica si estamos en la página de selección de clase or login
  const isClassSelection = location.pathname === '/select-class';
  const isLoginPage = location.pathname === '/login';

  return (
    <div className="app">
      {!isClassSelection && isAuthenticated && <Sidebar />}
      <div className="main-area">
        {!isClassSelection && isAuthenticated && <Header />}
        <div className="content">
          <Routes>
            <Route path='/select-class' element={<ProtectedRouteLogin><ClassSelectionPage /></ProtectedRouteLogin>} />
            <Route path='/login' element={isAuthenticated ? <Navigate to='/' replace /> : <LoginPage />} />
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
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default App