import React, { useEffect, useContext, useState } from 'react'
import './ClassAssignments.css'
import { useLocation, Link } from 'react-router-dom'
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

    // prefer student id persisted in localStorage (set in StudentDashboard)
    const studentId = Number(localStorage.getItem('student_id')) || studentClasses?.studentid || studentClasses?.id || studentClasses?.student_id || 1;
    if (studentId) {
      fetchClassAssignments(studentId, name)
    }
  }, [location, studentClasses])

  // derived id for links and other uses (falls back to class/context values)
  const currentStudentId = Number(localStorage.getItem('student_id')) || studentClasses?.studentid || studentClasses?.id || studentClasses?.student_id || 1;

  const normalize = (s) => (s || '').toString().toLowerCase().replace(/\s+/g, '')
  const filteredGrades = (classAssignments?.grades || []).filter(g => {
    if (!selectedCut) return true
    return normalize(g.evaluativeCut || g.evaluative_cut) === normalize(selectedCut)
  })

  const sumGrades = filteredGrades.reduce((s, g) => s + (Number(g.grade) || 0), 0)
  const sumMax = filteredGrades.reduce((s, g) => s + (Number(g.gradeMax) || Number(g.grade_max) || 0), 0)
  let noteDisplay = 'N/A'
  let displayPercentNumber = null
  if (filteredGrades.length) {
    if (!selectedCut) {
      const partialKeys = ['I P', 'II P', 'III P', 'IV P']
      const partialAgg = partialKeys.map(k => ({ key: k, sum: 0, sumMax: 0, count: 0 }))
      ;(classAssignments?.grades || []).forEach(g => {
        const cut = (g.evaluativeCut || g.evaluative_cut || '').toString()
        const idx = partialKeys.findIndex(pk => normalize(cut) === normalize(pk))
        if (idx >= 0) {
          partialAgg[idx].sum += Number(g.grade) || 0
          partialAgg[idx].sumMax += Number(g.gradeMax) || Number(g.grade_max) || 0
          partialAgg[idx].count += 1
        }
      })

      const partialPercents = partialAgg.map(p => {
        if (p.sumMax > 0) return (p.sum / 100) * 100
        if (p.count > 0) return (p.sum / p.count)
        return 0
      })
      const avgPercent = Math.round(partialPercents.reduce((s, v) => s + v, 0) / 4)
      noteDisplay = `Prom. anual ${avgPercent}%`
      displayPercentNumber = avgPercent
    } else {
      noteDisplay = sumMax > 0 ? `${sumGrades}/${100} pts` : `${sumGrades} pts`
      // compute percent for selected cut when possible
      if (sumMax > 0) displayPercentNumber = Math.round((sumGrades / sumMax) * 100)
      else displayPercentNumber = Math.round(sumGrades / filteredGrades.length)
    }
  }

  return (
    <div className='assignments-dashboard'>
      <div className="general-info__class">
        <h1>{className || 'Clase'}</h1>
        {/* Link to Assistances page passing className and studentId via state */}
        <div style={{marginLeft: 16}}>
        </div>
        <div className="side-info__class">
          <h2 className={displayPercentNumber !== null ? (displayPercentNumber < 60 ? 'note-low' : 'note-high') : ''}>
            Nota: <strong>{noteDisplay}</strong>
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
        <Link to="/assistances" state={{ className, studentId: currentStudentId }} className="btn-link">Ver asistencias</Link>
      </div>
      <div className='assignments-grid'>
        <div className="important-info__class">
          {(!selectedCut && classAssignments?.grades?.length) ? (
            <ul>
              {/* Render aggregated rows per partial when viewing 'Todos' */}
              {['I P', 'II P', 'III P', 'IV P'].map(pk => {
                const gradesFor = (classAssignments.grades || []).filter(g => normalize(g.evaluativeCut || g.evaluative_cut) === normalize(pk))
                const sum = gradesFor.reduce((s, g) => s + (Number(g.grade) || 0), 0)
                const sumMaxLocal = gradesFor.reduce((s, g) => s + (Number(g.gradeMax) || Number(g.grade_max) || 0), 0)
                const percent = sumMaxLocal > 0 ? Math.round((sum / 100) * 100) : (gradesFor.length ? Math.round(sum / gradesFor.length) : 0)
                return (
                  <li key={pk}>
                    <p><strong>{pk}</strong></p>
                    <p>{sum}/{sumMaxLocal} pts</p>
                    <p>{percent}%</p>
                  </li>
                )
              })}
            </ul>
          ) : (selectedCut && filteredGrades.length ? (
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
          ))}
        </div>
      </div>
    </div>
  )
}

export default ClassAssignments
