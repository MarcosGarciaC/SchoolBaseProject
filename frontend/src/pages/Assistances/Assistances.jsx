import React, { useEffect, useContext, useState } from 'react'
import './Assistances.css'
import { useLocation } from 'react-router-dom'
import { SchoolContext } from '../../context/SchoolContext.jsx'

const Assistances = () => {
  const location = useLocation()
  const { fetchAssistancesByStudent, assistancesByStudent } = useContext(SchoolContext)
  const [className, setClassName] = useState('')
  const [studentId, setStudentId] = useState(null)
  const [filtered, setFiltered] = useState([])

  useEffect(() => {
    const state = location.state || {}
    const cls = state.className || ''
    const sid = state.studentId || Number(localStorage.getItem('student_id')) || null
    setClassName(cls)
    setStudentId(sid)
    if (sid) fetchAssistancesByStudent(sid)
  }, [location])

  useEffect(() => {
    if (!assistancesByStudent || !className) return setFiltered([])

  
    const dates = assistancesByStudent.map(a => a.tuitionDate).filter(Boolean)
    const latest = dates.length ? dates.sort().reverse()[0] : null
    const clsLower = className.toLowerCase().trim()

    const filteredList = (assistancesByStudent || []).filter(a => {
      const classMatch = (a.className || '').toLowerCase().trim() === clsLower
      const isLatest = a.tuitionDate === latest

      const tuitionDate = new Date(a.tuitionDate)
      const assistanceDate = new Date(a.date)
      const validDate = tuitionDate <= assistanceDate

      return classMatch && isLatest && validDate
    })

    setFiltered(filteredList)
  }, [assistancesByStudent, className])

  return (
    <div className='assistances-page'>
      <h1>Asistencias — {className || 'Clase'}</h1>
      <p>Estudiante ID: {studentId || 'N/A'}</p>
      <div className='assistances-list'>
        {filtered.length ? (
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Alumno</th>
                <th>Tutoría</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.assistanceid}>
                  <td>{a.date}</td>
                  <td>{a.status}</td>
                  <td>{a.studentName}</td>
                  <td>{a.tuitionDate || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No se encontraron asistencias válidas para la última matrícula de este estudiante en la clase indicada.</p>
        )}
      </div>
    </div>
  )
}

export default Assistances
