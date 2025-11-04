import React, { useState, useContext } from 'react';
import './Sidebar.css';
import HomeIcon from '../../assets/HomeIcon.jsx';
import ProfileIcon from '../../assets/ProfileIcon.jsx';
import TeachersData from '../../assets/TeachersData.jsx';
import LogoutIcon from '../../assets/LogoutIcon.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const Sidebar = ({ isOpen = false }) => {
  const [activeLink, setActiveLink] = useState('home');
  const { logout } = useContext(AuthContext); // Usa el logout del contexto
  const navigate = useNavigate();

  const handleLinkClick = (linkName) => {
    setActiveLink(linkName);
  };

  const handleLogout = () => {
    // Usa la función logout del contexto que limpia todo
    logout();
    
    // Limpia todos los datos de localStorage
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('studentID');
    localStorage.removeItem('user');
    
    // Redirige al login
    navigate('/login');
    
    // Opcional: recargar la página para limpiar completamente el estado
    window.location.reload();
  };

  return (
    <aside className={`sidebar-box ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-box__items">
        <ul className="sidebar-box__list">
          <li className="sidebar-box__item">
            <Link
              to="/"
              className={`sidebar-box__link ${
                activeLink === 'home' ? 'active' : ''
              }`}
              onClick={() => handleLinkClick('home')}
            >
              <HomeIcon width={13} height={13} color="#000" />
              <span>Página Principal</span>
            </Link>
          </li>

          <li className="sidebar-box__item">
            <Link
              to="/teachers"
              className={`sidebar-box__link ${
                activeLink === 'teachers' ? 'active' : ''
              }`}
              onClick={() => handleLinkClick('teachers')}
            >
              <TeachersData width={13} height={13} color="#000" />
              <span>Maestros</span>
            </Link>
          </li>

          <li className="sidebar-box__item">
            <Link
              to="/personal-info"
              className={`sidebar-box__link ${
                activeLink === 'profile' ? 'active' : ''
              }`}
              onClick={() => handleLinkClick('profile')}
            >
              <ProfileIcon width={13} height={13} color="#000" />
              <span>Datos Personales</span>
            </Link>
          </li>
          <li className="sidebar-box__item">
            <Link
              to="/personal-info"
              className={`sidebar-box__link ${
                activeLink === 'profile' ? 'active' : ''
              }`}
              onClick={() => handleLinkClick('profile')}
            >
              <ProfileIcon width={13} height={13} color="#000" />
              <span>Datos Personales</span>
            </Link>
          </li>
        </ul>

        <button className="sidebar-box__logout-button" onClick={handleLogout}>
          <LogoutIcon width={13} height={13} color="#fff" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;