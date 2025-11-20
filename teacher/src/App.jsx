import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import './App.css'

// Components
import Sidebar from './components/Sidebar/sidebar.jsx'
import DashboardPage from './Pages/DashboardPage/DashboardPage.jsx'
import Header from './components/Header/Header.jsx'
import StudentsPage from './Pages/StudentsPage/StudentsPage.jsx'
import AssignmentPage from './Pages/AssignmentPage/AssignmentPage.jsx'
import ClassSelectionPage from './Pages/ClassSelectionPage/ClassSelectionPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

function App() {
  const navigate = useNavigate();
  const location = useLocation(); // <--- detecta la ruta actual

  useEffect(() => {
    const selectedClass = localStorage.getItem('selectedClass');
    if (!selectedClass && location.pathname !== '/select-class') {
      navigate('/select-class', { replace: true });
    }
  }, [navigate, location]);

  // Verifica si estamos en la página de selección de clase
  const isClassSelection = location.pathname === '/select-class';

  return (
    <div className="app">
      {!isClassSelection && <Sidebar />}
      <div className="main-area">
        {!isClassSelection && <Header />}
        <div className="content">
          <Routes>
            <Route path='/select-class' element={<ClassSelectionPage />} />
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
