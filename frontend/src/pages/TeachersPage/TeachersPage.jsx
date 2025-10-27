import React from 'react'
import './TeachersPage.css'

const TeachersPage = () => {
  return (
     <div className="dashboard">
      <div className="teachers-dashboard">
        <div className="search-wrapper">
          <input className="search-box" placeholder="Buscar maestro" />
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-search" viewBox="0 0 16 16">
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
          </svg>
        </div>

        <div className="info-teachers-dashboard">
        </div>
        <div className="teachers-list">
            <div className="teacher-card">
              <div className="circle-image-wrapper">
                <img className="circle-image"></img>
              </div>       
              <div className="teachers-data">
                <p className='p-teacher-name'>Roberto Carlos Salazar</p>
                <p className="p-details">Clases relacionadas:</p>
                <p className="p-details">Tel:</p>
                <p className="p-details">Correo:</p>
              </div>
            </div>
        </div>
      </div>

      <div className="avg-grade">
        <h2>Promedio Actual</h2>
        <div className="avg-grade__note">
          <h1>96%</h1>
        </div>
        <div className="avg-grade__details">
          <p><strong>Número de clases:</strong></p>
          <p><strong>Clase con mayor nota:</strong> Matemáticas (98%)</p>
          <p><strong>Clase con menor nota:</strong> Historia (92%)</p>
        </div>
      </div>
    </div>
  )
}

export default TeachersPage
