import React, { useEffect, useContext, useState } from 'react'
import './ClassAssignments.css'
import { useLocation } from 'react-router-dom'
import { SchoolContext } from '../../context/SchoolContext.jsx'

const ClassAssignments = () => {
  const location = useLocation()
  const { classAssignments, fetchClassAssignments, studentClasses } = useContext(SchoolContext)
  const [className, setClassName] = useState('')
  const [selectedCut, setSelectedCut] = useState('')

  useEffect(() => {
    const stateName = location.state && location.state.className
    const searchParams = new URLSearchParams(location.search)
    const queryName = searchParams.get('className')
    const name = stateName || queryName || ''
    setClassName(name)  

    const studentId = 1;
    if (studentId) {
      fetchClassAssignments(studentId, name)
    }
  }, [location, studentClasses])

  // helper + filtered grades by selected evaluative cut
  const normalize = (s) => (s || '').toString().toLowerCase().replace(/\s+/g, '')
  const filteredGrades = (classAssignments?.grades || []).filter(g => {
    if (!selectedCut) return true
    return normalize(g.evaluativeCut || g.evaluative_cut) === normalize(selectedCut)
  })

  return (
    <div className='assignments-dashboard'>
      <div className="general-info__class">
        <h1>{className || 'Clase'}</h1>
        <div className="side-info__class">
          <h2>
            Nota: {classAssignments?.grades && classAssignments.grades.length
              ? `${Math.round(classAssignments.grades.reduce((s, g) => s + (g.grade || 0), 0))}`
              : 'N/A'}/100 (%)
          </h2>
          <h2>Maestro: {classAssignments?.grades && classAssignments.grades[0]?.class?.name ? 'Ver en detalle' : 'N/A'}</h2>
        </div>
      </div>
      <div className="evaluation-cut">
        <label htmlFor="cutSelect" style={{marginRight:8, fontWeight:600}}>Filtrar por corte:</label>
        <select id="cutSelect" value={selectedCut} onChange={e => setSelectedCut(e.target.value)}>
          <option value="">Todos</option>
          <option value="I P">I P</option>
          <option value="II P">II P</option>
          <option value="III P">III P</option>
          <option value="IV P">IV P</option>
        </select>
      </div>
      <div className='assignments-grid'>
        <div className="important-info__class">
          {classAssignments?.grades?.length ? (
            <ul>
              {filteredGrades.map(item => (
                <li key={item.gradeId}>
                  <p><strong>{item.evaluationType}</strong></p>
                  <p>{item.grade}/{item.gradeMax}</p> 
                  <p>{item.feedback || 'N/A'}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>No hay asignaciones para esta clase.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default ClassAssignments
