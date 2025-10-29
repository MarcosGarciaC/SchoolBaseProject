import React, { useEffect, useContext } from 'react';
import './StudentDashboard.css';
import { SchoolContext } from '../../context/SchoolContext.jsx';
import { Link } from 'react-router-dom'

const StudentDashboard = () => {
  const { studentClasses, fetchStudentClasses } = useContext(SchoolContext);
  useEffect(() => {
    fetchStudentClasses(1);
  }, []);

  if (!studentClasses) {
    return <div className="loading-spinner"></div>;
  }

  localStorage.setItem('school_level', studentClasses.school_levelid);

  return (
    <div>
      <div className="dashboard">
        <div className="classes-dashboard">
          <div className="search-wrapper">
            <input className="search-box" placeholder="Busca la clase de tu interés" />
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-search" viewBox="0 0 16 16">
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
            </svg>
          </div>
          <div className="info-dashboard">
          <h1>Bienvenido {studentClasses.first_name} {studentClasses.last_name}!</h1>
          </div>
          <div className="classes-list">
            {studentClasses.classes.map((classItem) => (
              <div key={classItem.class_id} className="class-card">
                <div className="circle-gradient-wrapper">
                  <div className="circle-gradient"></div>
                  <p className='p-signatures'>96%</p>
                </div>
                <div className="classes-data">
                  <p className='p-name'>{classItem.class_name}</p>
                  <p className='p-signatures'>11 asignaciones</p>
                  <Link to="/assignments" state={{ className: classItem.class_name }}>Ver detalles de notas</Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="avg-grade">
          <h2>Promedio Actual</h2>
          <div className="avg-grade__note">
            <h1>96%</h1>
          </div>
          <div className="avg-grade__details">
            <p><strong>Número de clases:</strong> {studentClasses.classes.length}</p>
            <p><strong>Clase con mayor nota:</strong> Matemáticas (98%)</p>
            <p><strong>Clase con menor nota:</strong> Historia (92%)</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;