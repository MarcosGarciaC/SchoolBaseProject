import React, { useState, useContext } from 'react';
import './Sidebar.css';
import HomeIcon from '../../assets/HomeIcon.jsx';
import ProfileIcon from '../../assets/ProfileIcon.jsx';
import TeachersData from '../../assets/TeachersData.jsx';
import LogoutIcon from '../../assets/LogoutIcon.jsx';
import BillIcon from '../../assets/BillIcon.jsx'
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const Sidebar = ({ isOpen = false }) => {
  const [activeLink, setActiveLink] = useState('home');
  const [showConfirm, setShowConfirm] = useState(false);
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLinkClick = (linkName) => {
    setActiveLink(linkName);
  };

  const handleLogout = () => {
    setShowConfirm(true);
  };

  const handleConfirmLogout = () => {
    logout();
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('studentID');
    localStorage.removeItem('user');
    navigate('/login');
    window.location.reload();
    setShowConfirm(false);
  };

  const handleCancel = () => {
    setShowConfirm(false);
  };

  return (
    <>
    <aside className={`sidebar-box ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-box__items">
        <ul className="sidebar-box__list">
          <li className="sidebar-box__item">
            <Link
              to="/"
              className={`sidebar-box__link ${activeLink === 'home' ? 'active' : ''
                }`}
              onClick={() => handleLinkClick('home')}
            >
              <HomeIcon width={13} height={13} color="#000" />
              <span>Página Principal</span>
            </Link>
          </li>

          {/*<li className="sidebar-box__item">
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
          </li>*/}

          <li className="sidebar-box__item">
            <Link
              to="/personal-info"
              className={`sidebar-box__link ${activeLink === 'profile' ? 'active' : ''
                }`}
              onClick={() => handleLinkClick('profile')}
            >
              <ProfileIcon width={13} height={13} color="#000" />
              <span>Datos Personales</span>
            </Link>
          </li>
          <li className="sidebar-box__item">
            <Link
              to="/payments"
              className={`sidebar-box__link ${activeLink === 'pagos' ? 'active' : ''
                }`}
              onClick={() => handleLinkClick('pagos')}
            >
              <BillIcon width={13} height={13} color="#000" />
              <span>Pagos</span>
            </Link>
          </li>
        </ul>
        <div>
          <a className='sidebar-box__user'>Usuario Estudiante</a>
          <button className="sidebar-box__logout-button" onClick={handleLogout}>
            <LogoutIcon width={13} height={13} color="#fff" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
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