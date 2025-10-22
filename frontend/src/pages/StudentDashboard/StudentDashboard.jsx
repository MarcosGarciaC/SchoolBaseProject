import React, { useEffect, useContext } from 'react';
import './StudentDashboard.css';
import { SchoolContext } from '../../context/SchoolContext.jsx';

const StudentDashboard = () => {
  const { studentClasses, fetchStudentClasses } = useContext(SchoolContext);
  useEffect(() => {
    fetchStudentClasses(1);
  }, []);

  if (!studentClasses) {
    return <p className="loading-text">Cargando datos del estudiante...</p>;
  }

  return (
    <div className='dashboard'>
      <div className='classes-dashboard'>
        <input className='search-box' placeholder='Busca la clase de tu interés' />

        <h2>Estudiante: {studentClasses.first_name}</h2>
        <p><strong>Fecha de matrícula:</strong> {studentClasses.tuition_date}</p>
        <h3>Clases del curso actual</h3>
        <div className='classes-list'>
          {studentClasses.classes.map((classItem)=>(
            <div key={classItem.class_id} className='class-card'>
              <p>{classItem.class_name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
