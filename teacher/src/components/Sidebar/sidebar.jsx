import React, { useState, useContext } from 'react'
import './Sidebar.css'
import HomeIcon from '../../../../teacher/src/assets/HomeIcon'
import MortarBoard from '../../../../teacher/src/assets/MortarBoard'
import ListIcon from '../../../../teacher/src/assets/ListIcon'
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.jsx'

const Sidebar = ({ isOpen, onClose }) => {
  const [activeLink, setActiveLink] = useState('home')
  const [showConfirm, setShowConfirm] = useState(false)
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);

  const handleLinkClick = (linkName) => {
    setActiveLink(linkName);
    // Cerrar sidebar en móviles después de hacer clic
    if (window.innerWidth <= 768) {
      onClose();
    }
  };

  const handleLogout = () => {
    setShowConfirm(true);
  }

  const handleConfirmLogout = () => {
    try {
      if (logout) logout();
    } catch (e) {
      console.warn('logout failed:', e);
    }

    // Limpiar almacenamiento
    sessionStorage.removeItem('teacherID');
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('selectedClass');
    sessionStorage.removeItem('user');
    localStorage.removeItem('teacherID');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('selectedClass');
    localStorage.removeItem('selectedClassName');
    localStorage.removeItem('schoolLevelID');
    localStorage.removeItem('authToken');
      alert('Sesión cerrada exitosamente');

    navigate('/login');
    setShowConfirm(false);
  }

  const handleCancel = () => {
    setShowConfirm(false);
  }

  return (
    <>
    <aside className={`sidebar-box ${isOpen ? 'open' : ''}`}>
      {/* Botón de cerrar para móviles */}
      <button className="sidebar-close" onClick={onClose}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
          <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
        </svg>
      </button>

      <div className="sidebar-box__items">
        <ul className="sidebar-box__list">
          <li className="sidebar-box__item">
            <svg width="175" height="76px" viewBox="0 0 270 20" fill="#3E7A7A" xmlns="http://www.w3.org/2000/svg">
              <rect x="5" y="-4" width="48px" height="48px" rx="15" fill="white" />
              <g id="Logo">
                <g id="Vector 1">
                  <path
                    d="M51 30.2603C39.1714 21.5069 15.2514 4 14.2 4C13.5358 4 23.1464 11.0756 16.1714 20.138L51 30.2603Z"
                    fill="#3E7A7A"
                  />
                  <path
                    d="M10.9143 31.7414L29.3143 26.245L17.4857 24.4129L10.9143 31.7414Z"
                    fill="#3E7A7A"
                  />
                </g>
                <path
                  d="M9.45453 5.79168C9.15151 5.93056 8.84849 6.06944 8.54547 6.20832C9.13351 7.24725 9.71017 8.22112 10.3124 9.24359C11.824 11.7968 13.3453 14.3184 14.94 16.8086C15.869 18.256 16.8463 19.6732 17.9029 21.0336C19.7344 23.316 21.3315 25.8419 24.0719 27.5737C25.4022 28.42 27.5027 28.8243 29.2196 27.9286C30.9187 27.0767 31.9683 25.6453 32.7307 24.1908C32.7529 24.1478 32.775 24.1052 32.797 24.063C33.7309 22.2829 34.7122 20.542 36.4629 20.0392C40.4513 19.1304 44.9979 22.909 47.9113 26.4361C49.6834 28.6266 51.2842 30.9713 52.7176 33.3936C53.0023 33.8764 53.2612 34.3657 53.4937 34.8631C53.9742 35.91 54.4307 37.0778 54.5152 38.1225C54.8384 38.0408 55.1616 37.9592 55.4848 37.8775C54.8857 36.7128 54.2038 35.8269 53.5846 34.8134C53.2909 34.348 53.0023 33.8764 52.7176 33.3936C51.2842 30.9713 49.6834 28.6266 47.9113 26.4361C44.8215 23.0047 42.1256 17.9867 36.0906 18.0742C33.3314 18.4184 31.2449 20.541 30.138 22.6738C30.1114 22.7248 30.085 22.7762 30.0588 22.8281C28.8498 25.2443 27.4255 27.0729 24.6739 26.2206C22.0681 25.4178 19.6927 23.3094 17.9029 21.0336C16.8463 19.6732 15.869 18.256 14.94 16.8086C13.345 14.3181 11.9697 11.7059 10.769 9.00818C10.2908 7.9313 9.8576 6.88079 9.45453 5.79168Z"
                  fill="3E7A7A"
                  id="Vector 2"
                />
              </g>

              <text
                x="65"
                y="35"
                fontFamily="Inter"
                fontSize="35"
                fill="white"
                letterSpacing='2px'
              >
                SchoolEasy
              </text>
            </svg>
          </li>
          <li className="sidebar-box__item">
            <Link to='/' onClick={() => handleLinkClick('home')} className={`sidebar-box__link ${activeLink == 'home' ? 'active' : ''}`}>
              <HomeIcon width={18} height={18} />
              <span>Página Principal</span>
            </Link>
          </li>
          <li className="sidebar-box__item">
            <Link to='/students' onClick={() => handleLinkClick('students')} className={`sidebar-box__link ${activeLink == 'students' ? 'active' : ''}`}>
              <MortarBoard width={18} height={18} />
              <span>Estudiantes</span>
            </Link>
          </li>
          <li className="sidebar-box__item">
            <Link to='/assignments' onClick={() => handleLinkClick('assignments')} className={`sidebar-box__link ${activeLink == 'assignments' ? 'active' : ''}`}>
              <ListIcon width={18} height={18} />
              <span>Asignaciones</span>
            </Link>
          </li>
        </ul>
        <div>
          <a className='sidebar-box__user'>Usuario Maestro</a>
          <button className="sidebar-box__logout-button" onClick={handleLogout}>
            <span>Cerrar Sesión</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0z" />
              <path fillRule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z" />
            </svg>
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
  )
}

export default Sidebar