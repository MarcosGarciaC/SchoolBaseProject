import { useState, useContext, useEffect } from 'react'
import './App.css'
import { Route, Routes, Navigate } from 'react-router-dom'

import Sidebar from "./components/Sidebar/Sidebar";
import Header from './components/Header/Header';
import Dashboard from './pages/Dashboard/Dashboard'
import Students from './pages/Students/Students';
import AddStudent from './pages/AddStudent/AddStudent';
import StudentsInfo from './pages/Students/StudentsInfo/StudentsInfo';
import Teachers from './pages/Teachers/Teachers';
import TeachersInfo from './pages/Teachers/TeachersInfo/TeachersInfo';
import AddTeacher from './pages/AddTeacher/AddTeacher';
import PaymentPage from './pages/PaymentPage/PaymentPage';
import MonthlyPayments from './pages/PaymentPage/MonthlyPayments/MonthlyPayments';
import EmailSection from './pages/EmailSection/EmailSection';
import EditStudent from './pages/EditStudent/EditStudent';
import LoginPage from './pages/LoginPage/LoginPage.jsx';
import { AuthContext } from './context/AuthContext.jsx'
import Settings from './pages/Settings/Settings';
import UpdateStudent from './pages/UpdateStudent/UpdateStudent.jsx';
import UpdateTeacher from './pages/UpdateTeacher/UpdateTeacher.jsx'

function App() {
  const { isAuthenticated, loading } = useContext(AuthContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Detectar si estamos en móvil y manejar sidebar
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) {
        setIsSidebarOpen(false); // Cerrar sidebar por defecto en móvil
      } else {
        setIsSidebarOpen(true); // Abrir sidebar por defecto en desktop
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Mostrar loading mientras verifica autenticación
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <div className='app'>
      {/* Mostrar Sidebar y Header solo si está autenticado */}
      {isAuthenticated ? (
        <>
          <Sidebar 
            isOpen={isSidebarOpen} 
            toggleSidebar={toggleSidebar}
            isMobile={isMobile}
          />
          
          {/* Overlay para móvil cuando sidebar está abierto */}
          {isMobile && isSidebarOpen && (
            <div 
              className="sidebar-overlay"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          <div className={`main-area ${isSidebarOpen && !isMobile ? 'with-sidebar' : 'without-sidebar'}`}>
            <div className='header'>
              <Header 
                toggleSidebar={toggleSidebar} 
                isMobile={isMobile} 
              />
            </div>
            <div className="content">
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path='/students' element={<Students/>}/>
                <Route path='/students/add' element={<AddStudent/>}/>
                <Route path='/students/:id' element={<StudentsInfo/>}/>
                <Route path="/students/edit/:id" element={<EditStudent />} />
                <Route path='/teachers' element={<Teachers/>}/>
                <Route path='/teachers/:id' element={<TeachersInfo/>}/>
                <Route path='/teachers/add' element={<AddTeacher/>}/>
                <Route path='/payments' element={<PaymentPage/>}/>
                <Route path='/payments/monthly-payments' element={<MonthlyPayments/>}/>
                <Route path="/emails" element={<EmailSection />} />
                <Route path="/settings" element={<Settings/>}/>
                <Route path='/students/update/:studentId' element = {<UpdateStudent />}/>
                <Route path='/teachers/update/:teacherId' element={<UpdateTeacher/>} />
                <Route path="*" element={<Navigate to="/dashboard" />} />
              </Routes>
            </div>
          </div>
        </>
      ) : (
        // Si no está autenticado, mostrar solo la página de login
        <Routes>
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/admin/login" />} />
        </Routes>
      )}
    </div>
  )
}

export default App