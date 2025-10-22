import React, {useEffect, useContext} from 'react'
import './StudentDashboard.css'
import { SchoolContext } from '../../context/SchoolContext.jsx';

const StudentDashboard = (studentId, setStudentId) => {

  const {studentClasses, fetchStudentClasses} = useContext(SchoolContext);

  //studentId Simulado, no de localstorage (temporal)  
  studentId = 1;

  useEffect(() => {
    fetchStudentClasses(studentId);
  }, []);

   if (!studentClasses) {
    return <p className="loading-text">Cargando datos del estudiante...</p>;
  }

  return (
    <div className='dashboard'>
      <div className='classes-dashboard'>
          <input className='search-box' placeholder='Busca la clase de tu interés'></input>    
      </div>
    </div> 
  )
}

export default StudentDashboard
