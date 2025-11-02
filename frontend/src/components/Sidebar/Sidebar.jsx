import React, { useState } from 'react';
import './Sidebar.css';
import HomeIcon from '../../assets/HomeIcon.jsx';
import ProfileIcon from '../../assets/ProfileIcon.jsx';
import TeachersData from '../../assets/TeachersData.jsx';
import LogoutIcon from '../../assets/LogoutIcon.jsx';
import { Link } from 'react-router-dom';

const Sidebar = () => {
  const [activeLink, setActiveLink] = useState('home');

  const handleLinkClick = (linkName) => {
    setActiveLink(linkName);
  };

  const handleLogout = () => {
    // 🧹 Eliminar sesión
    localStorage.removeItem('isLoggedIn');

    // 🔄 Recargar la página para reiniciar completamente la app
    window.location.href = '/login';
  };

  return (
    <aside className="sidebar-box">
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
