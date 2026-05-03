import React, { useState, useEffect, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext.jsx'
import './Header.css'

const Header = ({ onMenuClick }) => {
  const navigate = useNavigate()
  const { getUserName } = useContext(AuthContext)

  const [welcomeText, setWelcomeText] = useState('')
  const [showWelcome, setShowWelcome] = useState(false)

  const handleBackClick = () => {
    navigate('/select-class')
  }

  useEffect(() => {
    const name = getUserName()

    if (name) {
      setWelcomeText(`Bienvenido, ${name}`)
    } else {
      setWelcomeText('Bienvenido')
    }

    // pequeño delay para animación
    setTimeout(() => {
      setShowWelcome(true)
    }, 100)
  }, [getUserName])

  return (
    <header className='header'>
      
      <button className="menu-toggle" onClick={onMenuClick}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
          <path fillRule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"/>
        </svg>
      </button>

      <div className="action-box">
        
        <div className="action-left__side">
          <button className="back-btn" onClick={handleBackClick}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"/>
            </svg>
            <span className="btn-text">Elegir otra clase</span>
          </button>

          <div className="search-wrapper">
            <input className="search-box" placeholder="Busca una clase" />
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="gray" viewBox="0 0 16 16">
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>
            </svg>
          </div>
        </div>

        <div className="action-right__side">
          <div className={`welcome-message ${showWelcome ? 'visible' : ''}`}>
            {welcomeText}
          </div>
        </div>

      </div>
    </header>
  )
}

export default Header
