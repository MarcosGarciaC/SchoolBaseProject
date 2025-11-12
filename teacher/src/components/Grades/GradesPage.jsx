import React, { useState } from 'react' 
import './GradesPage.css'
import { SchoolContext } from '../../context/SchoolContext';

const GradesPage = () => {
  const [assignments, setAssignments] = useState([
    { id: 1, title: "Asignación 1", class: "Ciencias Naturales", type: "Tarea", maxGrade: "15 pts", partial: "I P", room: "7mo" },
  ])

  const handleAddRow = () => {
    const newId = assignments.length + 1
    const newRow = {
      id: newId,
      title: "",
      class: "",
      type: "",
      maxGrade: "",
      partial: "",
      room: "",
      isNew: true
    }
    setAssignments([...assignments, newRow])
  }

  const handleChange = (index, field, value) => {
    const updatedAssignments = [...assignments]
    updatedAssignments[index][field] = value
    setAssignments(updatedAssignments)
  }

  return (
    <div className='grades-box'>
      <div className="grades-section">
        <div className="grades-header">
          <h3>Lista de notas</h3>
          <div className="grades-tools">
            <div className="search-wrapper_asg">
              <input className="search-box_asg" placeholder="Buscar por nombre" />
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </div>
            <button className="add-btn" onClick={handleAddRow}>
              <span className="add-icon"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-plus-lg" viewBox="0 0 16 16">
                <path fill-rule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2" />
              </svg></span>
            </button>
          </div>
        </div>
        <table className="grades-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Asignación</th>
              <th>Clase</th>
              <th>Tipo</th>
              <th>Nota Máxima</th>
              <th>Parcial</th>
              <th>Aula</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((asg, index) => (
              <tr key={asg.id} className={asg.isNew ? "new-row" : ""}>
                <td>{String(index + 1).padStart(2, "0")}</td>
                <td>
                  {asg.isNew ? (
                    <input
                      type="text"
                      className="input-cell"
                      placeholder="Nombre asignación"
                      value={asg.title}
                      onChange={(e) => handleChange(index, "title", e.target.value)}
                    />
                  ) : (
                    asg.title
                  )}
                </td>
                <td>
                  {asg.isNew ? (
                    <input
                      type="text"
                      className="input-cell"
                      placeholder="Clase"
                      value={asg.class}
                      onChange={(e) => handleChange(index, "class", e.target.value)}
                    />
                  ) : (
                    asg.class
                  )}
                </td>
                <td>
                  {asg.isNew ? (
                    <input
                      type="text"
                      className="input-cell"
                      placeholder="Tipo"
                      value={asg.type}
                      onChange={(e) => handleChange(index, "type", e.target.value)}
                    />
                  ) : (
                    asg.type
                  )}
                </td>
                <td>
                  {asg.isNew ? (
                    <input
                      type="text"
                      className="input-cell"
                      placeholder="Nota Máxima"
                      value={asg.maxGrade}
                      onChange={(e) => handleChange(index, "maxGrade", e.target.value)}
                    />
                  ) : (
                    asg.maxGrade
                  )}
                </td>
                <td>
                  {asg.isNew ? (
                    <input
                      type="text"
                      className="input-cell"
                      placeholder="Parcial"
                      value={asg.partial}
                      onChange={(e) => handleChange(index, "partial", e.target.value)}
                    />
                  ) : (
                    asg.partial
                  )}
                </td>
                <td>
                  {asg.isNew ? (
                    <input
                      type="text"
                      className="input-cell"
                      placeholder="Aula"
                      value={asg.room}
                      onChange={(e) => handleChange(index, "room", e.target.value)}
                    />
                  ) : (
                    asg.room
                  )}
                </td>
                <td className="actions">
                  <button className="edit-btn"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">
                    <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                    <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z" />
                  </svg></button>
                  <button className="delete-btn"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-trash-fill" viewBox="0 0 16 16">
                    <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                  </svg></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default GradesPage
