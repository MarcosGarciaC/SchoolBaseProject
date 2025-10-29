import React, { useState } from 'react'
import './Sidebar.css'
import HomeIcon from '../../assets/HomeIcon.jsx'
import ProfileIcon from '../../assets/ProfileIcon.jsx'
import TeachersData from '../../assets/TeachersData.jsx'
import LogoutIcon from '../../assets/LogoutIcon.jsx'
import { Link } from 'react-router-dom'
const Sidebar = () => {

  const [activeLink, setActiveLink] = useState('home');

  const handleLinkClick = (LinkName) => {
    setActiveLink(LinkName);
  }

  return (
    <aside className='sidebar-box'>
      <div className='sidebar-box__items'>
        <ul className='sidebar-box__list'>
          <li className='sidebar-box__item'>
            <Link to='/' 
            className={`sidebar-box__link ${activeLink === 'home'  ? 'active' : ''}`}
            onClick={() => handleLinkClick('home')}>
              <HomeIcon width={13} height={13} color="#000" />
              <span>Página Principal</span>
            </Link>
          </li>
          <li className='sidebar-box__item'>
            <Link to='/teachers' 
            className={`sidebar-box__link ${activeLink === 'teachers' ? 'active' : ''}`}
            onClick={() => handleLinkClick('teachers')}>
              <TeachersData width={13} height={13} color="#000" />
              <span>Maestros</span>
            </Link>
          </li>
          <li className='sidebar-box__item'>
            <Link to="/assignments"
            className={`sidebar-box__link ${activeLink === 'profile' ? 'active' : ''}`}
            onClick={() => handleLinkClick('profile')}>
              <ProfileIcon width={13} height={13} color="#000" />
              <span>Datos Personales</span>
            </Link>
          </li>
        </ul>
        <button className='sidebar-box__logout-button'>
          <LogoutIcon width={13} height={13} color="#ffff" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
