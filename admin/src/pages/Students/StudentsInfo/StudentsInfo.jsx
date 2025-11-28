import React, { useContext, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { SchoolContext } from '../../../context/SchoolContext'
import './StudentsInfo.css'

const StudentsInfo = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { studentsInfo, fetchStudentsInfo } = useContext(SchoolContext)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('general')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      if (id) {
        await fetchStudentsInfo(id)
      }
      setLoading(false)
    }
    load()
  }, [id, fetchStudentsInfo])

  if (loading) return (
    <div className="students-info-page">
      <div className="si-header">
        <button className="si-back" onClick={() => navigate(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Volver
        </button>
        <div className="si-title">
          <h2>Cargando estudiante...</h2>
          <div className="loading-spinner"></div>
        </div>
      </div>
    </div>
  )

  if (!studentsInfo) {
    return (
      <div className="students-info-page">
        <div className="si-header">
          <button className="si-back" onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Volver
          </button>
          <div className="si-title">
            <h2>Estudiante no encontrado</h2>
            <p>El estudiante solicitado no existe o no se pudo cargar.</p>
          </div>
        </div>
      </div>
    )
  }

  const s = studentsInfo

  return (
    <div className="students-info-page">
      {/* Header */}
      <div className="si-header">
        <button className="si-back" onClick={() => navigate(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Volver
        </button>
        <div className="si-title">
          <h2>{`${s.first_name || ''} ${s.middle_name || ''} ${s.last_name || ''}`.trim() || 'Estudiante'}</h2>
          <div className="si-status">
            <span className={`status-badge ${s.status ? 'active' : 'inactive'}`}>
              {s.status ? 'Activo' : 'Inactivo'}
            </span>
            <span className="si-code">Código: {s.code_MINED || '—'}</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="si-tabs">
        <button 
          className={`tab-btn ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          Información General
        </button>
        <button 
          className={`tab-btn ${activeTab === 'academic' ? 'active' : ''}`}
          onClick={() => setActiveTab('academic')}
        >
          Datos Académicos
        </button>
        <button 
          className={`tab-btn ${activeTab === 'tutors' ? 'active' : ''}`}
          onClick={() => setActiveTab('tutors')}
        >
          Tutores
        </button>
      </div>

      {/* Main Content */}
      <div className="si-content">
        {/* Sidebar - Student Card */}
        <aside className="si-card">
          <div className="si-photo-section">
            <div className="si-photo">
              {s.photo ? (
                <img src={s.photo} alt="Foto del estudiante" />
              ) : (
                <div className="si-avatar">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="7" r="4" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}
            </div>
            <div className="si-basic-info">
              <h3>Información Personal</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Género</span>
                  <span className="info-value">{s.gender || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Fecha Nac.</span>
                  <span className="info-value">{s.birth_date ? new Date(s.birth_date).toLocaleDateString('es-NI') : '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Teléfono</span>
                  <span className="info-value">{s.phone_number || '—'}</span>
                </div>
                <div className="info-item full-width">
                  <span className="info-label">Dirección</span>
                  <span className="info-value">{s.home_address || '—'}</span>
                </div>
                <div className="info-item full-width">
                  <span className="info-label">Enfermedades</span>
                  <span className="info-value">{s.illnesses || 'Ninguna'}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="si-main-content">
          {/* General Information Tab */}
          {activeTab === 'general' && (
            <div className="tab-content">
              <div className="content-section">
                <h3>Resumen del Estudiante</h3>
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon purple">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M12 14l9-5-9-5-9 5 9 5z" stroke="currentColor" strokeWidth="2"/>
                        <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-value">{s.current_tuition?.grade || '—'}</span>
                      <span className="stat-label">Grado Actual</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon blue">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-value">{s.current_tuition?.enrollment_year || '—'}</span>
                      <span className="stat-label">Año Matrícula</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon green">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-value">{s.tutors?.length || 0}</span>
                      <span className="stat-label">Tutores</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Current Enrollment */}
              {s.current_tuition && (
                <div className="content-section">
                  <h3>Matrícula Actual</h3>
                  <div className="enrollment-card">
                    <div className="enrollment-header">
                      <span className="enrollment-grade">{s.current_tuition.grade}</span>
                      <span className="enrollment-status active">Activa</span>
                    </div>
                    <div className="enrollment-details">
                      <div className="detail-item">
                        <span className="detail-label">Año Escolar</span>
                        <span className="detail-value">{s.current_tuition.enrollment_year}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Fecha de Matrícula</span>
                        <span className="detail-value">
                          {s.current_tuition.enrollment_date ? 
                            new Date(s.current_tuition.enrollment_date).toLocaleDateString('es-NI') : '—'}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Mensualidad</span>
                        <span className="detail-value">
                          {s.current_tuition.monthly_payment ? 
                            `C$ ${s.current_tuition.monthly_payment}` : '—'}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Beca</span>
                        <span className="detail-value">
                          {s.current_tuition.scholarship ? 'Sí' : 'No'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Academic Information Tab */}
          {activeTab === 'academic' && (
            <div className="tab-content">
              {s.academic_data ? (
                <div className="content-section">
                  <h3>Historial Académico</h3>
                  <div className="academic-card">
                    <div className="academic-grid">
                      <div className="academic-item">
                        <span className="academic-label">Grado de Ingreso</span>
                        <span className="academic-value">{s.academic_data.grade_of_entry || '—'}</span>
                      </div>
                      <div className="academic-item">
                        <span className="academic-label">Escuela de Origen</span>
                        <span className="academic-value">{s.academic_data.school_of_origin || '—'}</span>
                      </div>
                      <div className="academic-item">
                        <span className="academic-label">Razón de Admisión</span>
                        <span className="academic-value">{s.academic_data.reason_of_admision || '—'}</span>
                      </div>
                      <div className="academic-item full-width">
                        <span className="academic-label">Observaciones Generales</span>
                        <span className="academic-value">{s.academic_data.general_observs || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                    <path d="M12 14l9-5-9-5-9 5 9 5z" stroke="#cbd5e1" strokeWidth="2"/>
                    <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" stroke="#cbd5e1" strokeWidth="2"/>
                  </svg>
                  <h4>Sin datos académicos</h4>
                  <p>No se encontró información académica para este estudiante.</p>
                </div>
              )}

              {/* Enrollment History */}
              {s.tuition_history && s.tuition_history.length > 0 && (
                <div className="content-section">
                  <h3>Historial de Matrículas</h3>
                  <div className="history-table">
                    <div className="table-header">
                      <span>Año</span>
                      <span>Grado</span>
                      <span>Fecha</span>
                      <span>Estado</span>
                    </div>
                    {s.tuition_history.map((tuition, index) => (
                      <div key={index} className="table-row">
                        <span>{new Date(tuition.tuition_date).getFullYear()}</span>
                        <span>{tuition.grade}</span>
                        <span>{new Date(tuition.tuition_date).toLocaleDateString('es-NI')}</span>
                        <span className={`status ${tuition === s.current_tuition ? 'current' : 'past'}`}>
                          {tuition === s.current_tuition ? 'Actual' : 'Pasada'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tutors Tab */}
          {activeTab === 'tutors' && (
            <div className="tab-content">
              {s.tutors && s.tutors.length > 0 ? (
                <div className="tutors-grid">
                  {s.tutors.map((tutor, index) => (
                    <div key={tutor.tutorid} className="tutor-card">
                      <div className="tutor-header">
                        <div className="tutor-avatar">
                          <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="7" r="4" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                        <div className="tutor-info">
                          <h4>{`${tutor.first_name || ''} ${tutor.middle_name || ''} ${tutor.last_name || ''}`.trim()}</h4>
                          <span className="tutor-relationship">{tutor.relationship || 'Tutor'}</span>
                        </div>
                      </div>
                      <div className="tutor-details">
                        <div className="detail-row">
                          <span className="detail-label">Identificación</span>
                          <span className="detail-value">{tutor.identification_card || '—'}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Teléfono</span>
                          <span className="detail-value">{tutor.phone_number || '—'}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Email</span>
                          <span className="detail-value">{tutor.email_address || '—'}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Profesión</span>
                          <span className="detail-value">{tutor.profession || '—'}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Lugar de Trabajo</span>
                          <span className="detail-value">{tutor.work_place || '—'}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Dirección</span>
                          <span className="detail-value">{tutor.home_address || '—'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                    <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" stroke="#cbd5e1" strokeWidth="2"/>
                  </svg>
                  <h4>Sin tutores registrados</h4>
                  <p>No se encontraron tutores asociados a este estudiante.</p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default StudentsInfo