import React, { useState, useContext, useEffect } from 'react'
import './Teachers.css'
import { useNavigate } from 'react-router-dom'
import { SchoolContext } from '../../context/SchoolContext';

const Teachers = () => {
  const navigate = useNavigate()
  const { teachers, fetchTeachers, toggleteacherStatus } = useContext(SchoolContext)
  const [searchTerm, setSearchTerm] = useState('')
  const [gradeFilter, setGradeFilter] = useState('')
  const [tuitionFilter, setTuitionFilter] = useState('')
  const [loading, setLoading] = useState(true)

  // Cargar los datos al montar el componente
  useEffect(() => {
    const loadTeachers = async () => {
      try {
        setLoading(true)
        await fetchTeachers()
      } catch (error) {
        console.error('Error loading teachers:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTeachers()
  }, [fetchTeachers])

  // Adaptar los datos del backend a la estructura esperada por el frontend
  const adaptedTeachers = teachers.map(teacher => ({
    teacherid: teacher.teacherid, // Cambiado de teacherID a teacherid
    teacher_name: `${teacher.first_name} ${teacher.middle_name || ''} ${teacher.last_name} ${teacher.second_last_name || ''}`.trim(),
    code_MINED: teacher.identification_card,
    gender: teacher.gender === 'M' ? 'Masculino' : teacher.gender === 'F' ? 'Femenino' : teacher.gender,
    email: teacher.email_address,
    phone_number: teacher.phone_number,
    major: teacher.major,
    classes: teacher.classes,
    // Usar el status real del backend en lugar de asignar true por defecto
    status: teacher.status !== undefined ? teacher.status : true, // Si no viene status, asumir activo
    // Campos que podrían no estar en el backend - ajustar según necesidad
    grade: teacher.grade || '', // Si no existe en el backend
    birth_date: teacher.birth_date || '', // Si no existe en el backend
    tuition_date: teacher.tuition_date || '' // Si no existe en el backend
  }))

  const uniqueGrades = [...new Set(adaptedTeachers
    .map(t => t.grade)
    .filter(g => g && g.trim() !== ''))].sort()

  const uniqueTuitionYears = [...new Set(adaptedTeachers
    .map(t => t.tuition_date ? new Date(t.tuition_date).getFullYear() : null)
    .filter(y => y !== null)
  )].sort((a, b) => b - a)

  const filteredTeachers = adaptedTeachers.filter(t => {
    const fullName = t.teacher_name?.toLowerCase() || ''
    const code = t.code_MINED?.toLowerCase() || ''
    const search = searchTerm.toLowerCase()

    const matchesSearch = fullName.includes(search) || code.includes(search)
    const matchesGrade = !gradeFilter || t.grade === gradeFilter
    const tuitionYear = t.tuition_date ? new Date(t.tuition_date).getFullYear() : null
    const matchesTuition = !tuitionFilter || tuitionYear === parseInt(tuitionFilter)

    return matchesSearch && matchesGrade && matchesTuition
  })

  const sortedTeachers = [...filteredTeachers].sort((a, b) => {
    if (a.status && !b.status) return -1
    if (!a.status && b.status) return 1
    return 0
  })

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleDateString('es-NI')
  }

  const getStatusBadge = (status) => {
    return status === true ? 'Activo' : 'Inactivo'
  }

  const getStatusClass = (status) => {
    return status === true ? 'active' : 'inactive'
  }

  const clearFilters = () => {
    setSearchTerm('')
    setGradeFilter('')
    setTuitionFilter('')
  }
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState(null);

  const openModal = (teacherid) => {
    setSelectedTeacherId(teacherid);
    setModalOpen(true);
  };

  const closeModal = () => {
    setSelectedTeacherId(null);
    setModalOpen(false);
  };

  const goToUpdateTeacher = () => navigate('/teachers/update')
  const goToAddTeacher = () => navigate('/teachers/add')

  if (loading) {
    return (
      <div className='students-page'>
        <div className="student-page__content">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            Cargando docentes...
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='students-page'>
      <div className="student-page__head">
        <h1>Docentes ({adaptedTeachers.length})</h1>
        <div className="student-page__actions">
          Agregar
          <button className="btn-add__student" title="Agregar docente" onClick={goToAddTeacher}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2" />
            </svg>
          </button>
        </div>
      </div>

      <div className="student-page__content">
        <div className="student-section">
          <div className="student-header">
            <h3>Lista de Docentes ({filteredTeachers.length})</h3>
            <div className="student-tools">
              <div className="search-wrapper_tb">
                <input
                  className="search-box_tb"
                  placeholder="Buscar por nombre o cédula"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                </svg>
              </div>

              {(searchTerm || gradeFilter || tuitionFilter) && (
                <button className="btn-clear-filters" onClick={clearFilters} title="Limpiar filtros">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {modalOpen && (
            <div className="modal-backdrop">
              <div className="modal-content">
                <h3>Confirmación</h3>
                <p>¿Seguro que deseas cambiar el estado de este docente?</p>
                <div className="modal-actions">
                  <button
                    className="btn-confirm"
                    onClick={async () => {
                      if (selectedTeacherId) {
                        await toggleteacherStatus(selectedTeacherId); // <- tu función del context
                        await fetchTeachers(); // refrescar lista
                        closeModal();
                      }
                    }}
                  >
                    Sí, cambiar
                  </button>
                  <button className="btn-cancel" onClick={closeModal}>Cancelar</button>
                </div>
              </div>
            </div>
          )}


          <table className='students-table'>
            <thead>
              <tr>
                <th>No</th>
                <th>Docente</th>
                <th>Género</th>
                <th>Especialidad</th>
                <th>Cédula</th>
                <th>Correo electrónico</th>
                <th>Teléfono</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.length === 0 ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '2rem' }}>
                    {teachers.length === 0 ? 'No hay docentes registrados.' : 'No se encontraron docentes con los filtros aplicados.'}
                  </td>
                </tr>
              ) : (
                sortedTeachers.map((t, index) => (
                  <tr key={t.teacherid}>
                    <td style={{ color: "black" }}>{String(index + 1).padStart(2, '0')}</td>
                    <td style={{ color: "black" }}>{t.teacher_name || 'Sin nombre'}</td>
                    <td>{t.gender || '—'}</td>
                    <td>{t.major || '—'}</td>
                    <td>{t.code_MINED || '—'}</td>
                    <td>{t.email || '—'}</td>
                    <td>{t.phone_number || '—'}</td>
                    <td>
                      <span className={`status-badge ${getStatusClass(t.status)}`}>
                        {getStatusBadge(t.status)}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn-action" title="Editar" onClick={() => navigate(`/teachers/update/${t.teacherid}`)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-pen" viewBox="0 0 16 16">
                          <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z" />
                        </svg>
                      </button>

                      <button
                        className="btn-action btn-status"
                        title="Cambiar estado"
                        onClick={() => openModal(t.teacherid)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                          <path d="M15 8a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1 0-1h13A.5.5 0 0 1 15 8z" />
                        </svg>
                      </button>

                      <button
                        className="btn-action btn-view"
                        title="Ver detalles"
                        onClick={() => navigate(`/teachers/${t.teacherid}`)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                          <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                          <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Teachers