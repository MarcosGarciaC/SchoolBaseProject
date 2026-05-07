import React, { useState, useContext, useEffect } from 'react';
import './Sidebar.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';

import HomeIcon from '../../assets/HomeIcon.jsx';
import MortarBoard from '../../assets/MortarBoard.jsx';
import PeopleIcon from '../../assets/PeopleIcon.jsx';
import CoinIcon from '../../assets/CoinIcon.jsx';
import EnvelopIcon from '../../assets/EnvelopIcon.jsx';
import GearIcon from '../../assets/GearIcon.jsx';
import { AuthContext } from '../../context/AuthContext.jsx';

const Sidebar = ({ isOpen, toggleSidebar, isMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);
  const [activeLink, setActiveLink] = useState('home');
  const [paymentsOpen, setPaymentsOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  // Determina si estamos en alguna subruta de pagos
  const isPaymentsActive = location.pathname.startsWith('/payments');

  // Cerrar submenú al cambiar de ruta en móvil
  useEffect(() => {
    if (isMobile && isPaymentsActive) {
      setPaymentsOpen(true);
    }
  }, [location.pathname, isMobile]);

  const handleLinkClick = (linkName) => {
    setActiveLink(linkName);
    // Cerrar sidebar en móvil al hacer clic en un enlace
    if (isMobile) {
      toggleSidebar();
    }
  };

  const togglePayments = () => {
    setPaymentsOpen(!paymentsOpen);
    setActiveLink('payments');
  };

  // Función para cerrar sesión
  const handleLogout = () => {
    setShowConfirm(true);
  };

  const handleConfirmLogout = () => {
    try {
      console.log('Iniciando proceso de logout...');
      
      // Limpiar sessionStorage
      sessionStorage.removeItem('adminID');
      sessionStorage.removeItem('isLoggedIn');
      sessionStorage.removeItem('userType');
      sessionStorage.removeItem('adminUsername');
      
      console.log('sessionStorage limpiado');

      // Limpiar localStorage también por si acaso
      localStorage.removeItem('adminID');
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userType');
      localStorage.removeItem('adminUsername');
      
      console.log('localStorage limpiado');

      // Llamar a la función logout del contexto si existe
      if (logout) {
        logout();
        console.log('Función logout del contexto ejecutada');
      }

      // Forzar la redirección
      console.log('Redirigiendo a /login...');
      navigate('/login', { replace: true });
      
    } catch (error) {
      console.error('Error durante el logout:', error);
      // Si hay error, redirigir de todas formas
      navigate('/login', { replace: true });
    }
    setShowConfirm(false);
  };

  const handleCancel = () => {
    setShowConfirm(false);
  };

  // Función para cerrar submenús en móvil
  const handleSubmenuItemClick = () => {
    if (isMobile) {
      toggleSidebar();
    }
  };

  return (
    <>
      <aside className={`sidebar-box ${isOpen ? 'open' : ''}`}>
        {/* Botón de cerrar en móvil */}
        {isMobile && (
          <button className="close-sidebar" onClick={toggleSidebar}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M6 6L18 18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
        
        <div className="sidebar-box__items">
          <ul className="sidebar-box__list">
            <li className="sidebar-box__item-svg">
              <div className="logo-container">
                <svg width="175" height="40px" viewBox="0 0 270 20" fill="black" xmlns="http://www.w3.org/2000/svg">
                  <rect x="7" y="-4" width="45px" height="45px" rx="15" fill="white" />
                  <g id="Logo">
                    <g id="Vector 1">
                      <path d="M51 30.2603C39.1714 21.5069 15.2514 4 14.2 4C13.5358 4 23.1464 11.0756 16.1714 20.138L51 30.2603Z" fill="black" />
                      <path d="M10.9143 31.7414L29.3143 26.245L17.4857 24.4129L10.9143 31.7414Z" fill="black" />
                    </g>
                  </g>
                  <text x="65" y="29" fontFamily="Inter" fontSize="25" fill="white" letterSpacing="2.5px">
                    SchoolEasy
                  </text>
                </svg>
              </div>
            </li>

            <li className="sidebar-box__item">
              <Link
                to="/dashboard"
                onClick={() => handleLinkClick('home')}
                className={`sidebar-box__link ${activeLink === 'home' ? 'active' : ''}`}
              >
                <HomeIcon width={15} height={15} />
                <span className="link-text">Página Principal</span>
              </Link>
            </li>

            <li className="sidebar-box__item">
              <Link
                to="/students"
                onClick={() => handleLinkClick('students')}
                className={`sidebar-box__link ${activeLink === 'students' ? 'active' : ''}`}
              >
                <MortarBoard width={15} height={15} />
                <span className="link-text">Estudiantes</span>
              </Link>
            </li>

            <li className="sidebar-box__item">
              <Link
                to="/teachers"
                onClick={() => handleLinkClick('teachers')}
                className={`sidebar-box__link ${activeLink === 'teachers' ? 'active' : ''}`}
              >
                <PeopleIcon width={15} height={15} />
                <span className="link-text">Maestros</span>
              </Link>
            </li>

            {/* === MENÚ DESPLEGABLE PAGOS === */}
            <li className="sidebar-box__item-dropdown">
              <div
                onClick={togglePayments}
                className={`sidebar-box__link dropdown-header ${isPaymentsActive ? 'active' : ''}`}
              >
                <div className="dropdown-header__content">
                  <CoinIcon width={15} height={15} />
                  <span className="link-text">Pagos</span>
                </div>
                <svg
                  className={`dropdown-arrow ${paymentsOpen ? 'open' : ''}`}
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>

              {/* Submenú */}
              {paymentsOpen && (
                <div className="submenu-wrapper">
                  <div className={`submenu-bar 
                    ${location.pathname === "/payments" ? "top-active" : ""}
                    ${location.pathname.startsWith("/payments/monthly-payments") ? "bottom-active" : ""}
                  `}></div>

                  <ul className="sidebar-box__submenu">
                    <li>
                      <Link
                        to="/payments"
                        onClick={handleSubmenuItemClick}
                        className={`sidebar-box__link submenu-item ${location.pathname === "/payments" ? "submenu-active" : ""}`}
                      >
                        <span className="link-text">Matrículas</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/payments/monthly-payments"
                        onClick={handleSubmenuItemClick}
                        className={`sidebar-box__link submenu-item ${location.pathname.startsWith("/payments/monthly-payments") ? "submenu-active" : ""}`}
                      >
                        <span className="link-text">Mensualidades</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              )}
            </li>

            <li className="sidebar-box__item">
              <Link
                to="/emails"
                onClick={() => handleLinkClick('emails')}
                className={`sidebar-box__link ${activeLink === 'emails' ? 'active' : ''}`}
              >
                <EnvelopIcon width={15} height={15} />
                <span className="link-text">Mensajes</span>
              </Link>
            </li>

            <li className="sidebar-box__item">
              <Link
                to="/settings"
                onClick={() => handleLinkClick('settings')}
                className={`sidebar-box__link ${activeLink === 'settings' ? 'active' : ''}`}
              >
                <GearIcon width={15} height={15} />
                <span className="link-text">Ajustes</span>
              </Link>
            </li>
          </ul>
          <a className='sidebar-box__user'>Usuario Administrador</a>
          {/* Botón de cerrar sesión con funcionalidad */}
          <button 
            className="sidebar-box__logout-button"
            onClick={handleLogout}
          >
            <span>Cerrar Sesión</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-box-arrow-right" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0v2z" />
              <path fillRule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3z" />
            </svg>
          </button>
        </div>
      </aside>
      {showConfirm && (
        <div className="modal">
          <div className="modal-content">
            <p>¿Seguro desea salir?</p>
            <button onClick={handleConfirmLogout}>Si</button>
            <button onClick={handleCancel}>No</button>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;