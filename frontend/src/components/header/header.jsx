import React, { useContext, useState, useEffect } from 'react'
import './header.css'
import "https://kit.fontawesome.com/ef73f50f34.js"
import { AuthContext } from '../../context/AuthContext.jsx';

const Header = ({ onToggleSidebar, isSidebarOpen }) => {
  const { user } = useContext(AuthContext);
  const [showWelcome, setShowWelcome] = useState(false);
  const [welcomeText, setWelcomeText] = useState('');

  useEffect(() => {
    if (user) {
      // Construir el nombre completo
      const firstName = user.nombre || user.name || user.user_name || '';
      const lastName = user.apellido || user.lastname || '';
      
      if (firstName) {
        const fullName = `Bienvenido, ${firstName} ${lastName}`.trim();
        setWelcomeText(fullName);
        setShowWelcome(true);
      }
    } else {
      setShowWelcome(false);
      setWelcomeText('');
    }
  }, [user]);

  return (
<div className={`header ${isSidebarOpen ? 'header-hidden' : ''}`}>      <div className='header-left'>
        <div className="flex items-center justify-center min-h-screen bg-white p-8">
          <svg width="175" height="76px" viewBox="0 0 270 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Logo */}
            <g id="Logo">
              <g id="Vector 1">
                <path
                  d="M51 30.2603C39.1714 21.5069 15.2514 4 14.2 4C13.5358 4 23.1464 11.0756 16.1714 20.138L51 30.2603Z"
                  fill="#F2BA1D"
                />
                <path
                  d="M10.9143 31.7414L29.3143 26.245L17.4857 24.4129L10.9143 31.7414Z"
                  fill="#F2BA1D"
                />
              </g>
              <path
                d="M9.45453 5.79168C9.15151 5.93056 8.84849 6.06944 8.54547 6.20832C9.13351 7.24725 9.71017 8.22112 10.3124 9.24359C11.824 11.7968 13.3453 14.3184 14.94 16.8086C15.869 18.256 16.8463 19.6732 17.9029 21.0336C19.7344 23.316 21.3315 25.8419 24.0719 27.5737C25.4022 28.42 27.5027 28.8243 29.2196 27.9286C30.9187 27.0767 31.9683 25.6453 32.7307 24.1908C32.7529 24.1478 32.775 24.1052 32.797 24.063C33.7309 22.2829 34.7122 20.542 36.4629 20.0392C40.4513 19.1304 44.9979 22.909 47.9113 26.4361C49.6834 28.6266 51.2842 30.9713 52.7176 33.3936C53.0023 33.8764 53.2612 34.3657 53.4937 34.8631C53.9742 35.91 54.4307 37.0778 54.5152 38.1225C54.8384 38.0408 55.1616 37.9592 55.4848 37.8775C54.8857 36.7128 54.2038 35.8269 53.5846 34.8134C53.2909 34.348 53.0023 33.8764 52.7176 33.3936C51.2842 30.9713 49.6834 28.6266 47.9113 26.4361C44.8215 23.0047 42.1256 17.9867 36.0906 18.0742C33.3314 18.4184 31.2449 20.541 30.138 22.6738C30.1114 22.7248 30.085 22.7762 30.0588 22.8281C28.8498 25.2443 27.4255 27.0729 24.6739 26.2206C22.0681 25.4178 19.6927 23.3094 17.9029 21.0336C16.8463 19.6732 15.869 18.256 14.94 16.8086C13.345 14.3181 11.9697 11.7059 10.769 9.00818C10.2908 7.9313 9.8576 6.88079 9.45453 5.79168Z"
                fill="black"
                id="Vector 2"
              />
            </g>

            {/* Text "SchoolEasy" */}
            <text
              x="65"
              y="30"
              fontFamily="Instrument Serif, serif"
              fontSize="30"
              fill="black"
            >
              SchoolEasy
            </text>
          </svg>
        </div>
      </div>

      <div className='header-right'>
        {/* Mensaje de bienvenida */}
        {welcomeText && (
          <div className={`welcome-message ${showWelcome ? 'visible' : ''}`}>
            {welcomeText}
          </div>
        )}

        <div className="header-action__side">
          <ul className="header-action__list">
           {/* <li className='header-action desktop-only'>
              <div className="icon-background__list">
                <button className='header-action__btn'>
                  <i className="fa-regular fa-bell"></i>
                </button>
              </div>
            </li>*/}
            <li className='header-action'>
              <div className="icon-background__list">
                <button className='header-action__btn'>
                  <i className="fa-solid fa-gear"></i>
                </button>
              </div>
            </li>
            <li className='header-action desktop-only'>
              <div className="icon-background__list">
                <button className='header-action__btn'>
                  <i className="fa-regular fa-circle-user"></i>
                </button>
              </div>
            </li>
            <li className="header-action mobile-only">
              <div className="icon-background__list">
                <button className="header-action__btn" onClick={onToggleSidebar}>
                  <i className="fa-solid fa-bars"></i>
                </button>
              </div>
            </li>

          </ul>
        </div>
      </div>
    </div>
  )
}

export default Header