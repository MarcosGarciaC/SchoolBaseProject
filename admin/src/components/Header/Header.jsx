import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Header.css'
import { AuthContext } from '../../context/AuthContext.jsx'

const Header = ({ toggleSidebar, isMobile }) => {
  const navigate = useNavigate()
  const { adminUsername, user } = useContext(AuthContext)

  const [welcomeText, setWelcomeText] = useState('')
  const [showWelcome, setShowWelcome] = useState(false)

  const handleGoBack = () => {
    navigate(-1)
  }

  useEffect(() => {
    // Prioridad: user → adminUsername
    if (user) {
      const firstName = user.nombre || user.name || user.user_name || ''
      const lastName = user.apellido || user.lastname || ''

      if (firstName) {
        const fullName = `Bienvenido, ${firstName} ${lastName}`.trim()
        setWelcomeText(fullName)
        setShowWelcome(true)
      }
    } else if (adminUsername) {
      setWelcomeText(`Bienvenido, ${adminUsername}`)
      setShowWelcome(true)
    } else {
      setWelcomeText('Bienvenido, Admin')
      setShowWelcome(true)
    }
  }, [user, adminUsername])

  return (
    <header className='header'>
      <div className="action-box">
        
        <div className="action-left__side">
          {isMobile && (
            <button className="menu-toggle-btn" onClick={toggleSidebar}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5z"/>
              </svg>
            </button>
          )}

          <button className="back-btn" onClick={handleGoBack}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"/>
            </svg>
          </button>
        </div>

        <div className="action-right__side">
          {/* Nuevo mensaje dinámico */}
          {welcomeText && (
            <div className={`welcome-message ${showWelcome ? 'visible' : ''}`}>
              {welcomeText}
            </div>
          )}
        </div>

      </div>
    </header>
  )
}

export default Header
