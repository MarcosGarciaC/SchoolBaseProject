import React, { useState } from 'react';
import './Sidebar.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Importa tus íconos
import HomeIcon from '../../assets/HomeIcon.jsx';
import MortarBoard from '../../assets/MortarBoard.jsx';
import ListIcon from '../../assets/ListIcon.jsx';

const Sidebar = () => {
  const [activeLink, setActiveLink] = useState('home');
  const { logoutTeacher } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); 

  // Sincronizar activeLink con la ruta actual
  React.useEffect(() => {
    const path = location.pathname;
    if (path.includes('/dashboard')) setActiveLink('home');
    else if (path.includes('/students')) setActiveLink('students');
    else if (path.includes('/assignments')) setActiveLink('assignments');
  }, [location]);

  const handleLinkClick = (linkName) => {
    setActiveLink(linkName);
  };

  const handleLogout = () => {
    logoutTeacher();
    navigate('/teacher/login');
  };

  return (
    <aside className="sidebar-box">
      <div className="sidebar-box__items">
        <ul className="sidebar-box__list">
          <li className="sidebar-box__item">
            <svg width="175" height="76px" viewBox="0 0 270 20" fill="#3E7A7A" xmlns="http://www.w3.org/2000/svg">
              <rect x="5" y="-4" width="48px" height="48px" rx="15" fill="white" />
              <g id="Logo">
                <g id="Vector 1">
                  <path d="M51 30.2603C39.1714 21.5069 15.2514 4 14.2 4C13.5358 4 23.1464 11.0756 16.1714 20.138L51 30.2603Z" fill="#3E7A7A"/>
                  <path d="M10.9143 31.7414L29.3143 26.245L17.4857 24.4129L10.9143 31.7414Z" fill="#3E7A7A"/>
                </g>
              </g>

              <text
                x="65"
                y="35"
                fontFamily="Inter"
                fontSize="35"
                fill="white"
                letterSpacing="2px"
              >
                SchoolEasy
              </text>
            </svg>
          </li>

          <li className="sidebar-box__item">
            <Link
              to="/teacher/dashboard" // ← Ruta corregida
              onClick={() => handleLinkClick('home')}
              className={`sidebar-box__link ${activeLink === 'home' ? 'active' : ''}`}
            >
              <HomeIcon width={15} height={15} />
              <span>Página Principal</span>
            </Link>
          </li>

          <li className="sidebar-box__item">
            <Link
              to="/teacher/students" // ← CAMBIADO: /teacher/students
              onClick={() => handleLinkClick('students')}
              className={`sidebar-box__link ${activeLink === 'students' ? 'active' : ''}`}
            >
              <MortarBoard width={15} height={15} />
              <span>Estudiantes</span>
            </Link>
          </li>

          <li className="sidebar-box__item">
            <Link
              to="/teacher/assignments" // ← CAMBIADO: /teacher/assignments
              onClick={() => handleLinkClick('assignments')}
              className={`sidebar-box__link ${activeLink === 'assignments' ? 'active' : ''}`}
            >
              <ListIcon width={15} height={15} />
              <span>Asignaciones</span>
            </Link>
          </li>
        </ul>

        <button
          className="sidebar-box__logout-button"
          onClick={handleLogout}
        >
          <span>Cerrar Sesión</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-box-arrow-right" viewBox="0 0 16 16">
            <path fillRule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0v2z"/>
            <path fillRule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3z"/>
          </svg>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;