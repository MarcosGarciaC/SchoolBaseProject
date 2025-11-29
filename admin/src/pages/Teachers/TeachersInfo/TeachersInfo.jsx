import React, { useContext, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { SchoolContext } from '../../../context/SchoolContext'
import './TeachersInfo.css'

const TeachersInfo = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { teachersInfo, fetchTeachersInfo } = useContext(SchoolContext)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('general')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      if (id) await fetchTeachersInfo(id)
      setLoading(false)
    }
    load()
  }, [id, fetchTeachersInfo])

  if (loading) return (
    <div className="teachers-info-page">
      <div className="ti-header">
        <button className="ti-back" onClick={() => navigate(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Volver
        </button>
        <div className="ti-title">
          <h2>Cargando docente...</h2>
          <div className="loading-spinner"></div>
        </div>
      </div>
    </div>
  )

  if (!teachersInfo) {
    return (
      <div className="teachers-info-page">
        <div className="ti-header">
          <button className="ti-back" onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Volver
          </button>
          <div className="ti-title">
            <h2>Docente no encontrado</h2>
            <p>El docente solicitado no existe o no se pudo cargar.</p>
          </div>
        </div>
      </div>
    )
  }

  const t = teachersInfo

  // Usar taughtClasses directamente en lugar de extraer de guidedLevels
  const taughtClasses = t.taughtClasses || []

  return (
    <div className="teachers-info-page">
      {/* Header */}
      <div className="ti-header">
        <button className="ti-back" onClick={() => navigate(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Volver
        </button>
        <div className="ti-title">
          <h2>{`${t.first_name || ''} ${t.middle_name || ''} ${t.last_name || ''}`.trim() || 'Docente'}</h2>
          <div className="ti-status">
            <span className="ti-code">Especialidad: {t.major || '—'}</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="ti-tabs">
        <button 
          className={`tab-btn ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          Información General
        </button>
        <button 
          className={`tab-btn ${activeTab === 'classes' ? 'active' : ''}`}
          onClick={() => setActiveTab('classes')}
        >
          Clases Impartidas
        </button>
        <button 
          className={`tab-btn ${activeTab === 'levels' ? 'active' : ''}`}
          onClick={() => setActiveTab('levels')}
        >
          Niveles Guiados
        </button>
      </div>

      {/* Main Content */}
      <div className="ti-content">
        {/* Sidebar - Teacher Card */}
        <aside className="ti-card">
          <div className="ti-photo-section">
            <div className="ti-photo">
              {t.photo ? (
                <img src={t.photo} alt="Foto del docente" />
              ) : (
                <div className="ti-avatar">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="7" r="4" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}
            </div>
            <div className="ti-basic-info">
              <h3>Información Personal</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Cédula</span>
                  <span className="info-value">{t.identification_card || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Género</span>
                  <span className="info-value">{t.gender || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Teléfono</span>
                  <span className="info-value">{t.phone_number || '—'}</span>
                </div>
                <div className="info-item full-width">
                  <span className="info-label">Correo</span>
                  <span className="info-value">{t.email_address || '—'}</span>
                </div>
                <div className="info-item full-width">
                  <span className="info-label">Especialidad</span>
                  <span className="info-value">{t.major || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="ti-main-content">
          {/* General Information Tab */}
          {activeTab === 'general' && (
            <div className="tab-content">
              <div className="content-section">
                <h3>Resumen del Docente</h3>
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon purple">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M12 14l9-5-9-5-9 5 9 5z" stroke="currentColor" strokeWidth="2"/>
                        <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-value">{taughtClasses.length}</span>
                      <span className="stat-label">Clases Impartidas</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon blue">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-value">{t.guidedLevels?.length || 0}</span>
                      <span className="stat-label">Niveles Guiados</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon green">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-value">{t.totalTaughtClasses || 0}</span>
                      <span className="stat-label">Total Clases</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div className="content-section">
                <h3>Información Profesional</h3>
                <div className="professional-card">
                  <div className="professional-grid">
                    <div className="professional-item">
                      <span className="professional-label">Título Profesional</span>
                      <span className="professional-value">{t.major || '—'}</span>
                    </div>
                    <div className="professional-item">
                      <span className="professional-label">Estado</span>
                      <span className={`status-badge ${t.status ? 'active' : 'inactive'}`}>
                        {t.status ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Overview */}
              <div className="content-section">
                <h3>Vista Rápida</h3>
                <div className="overview-grid">
                  <div className="overview-item">
                    <span className="overview-label">Niveles como Guía:</span>
                    <span className="overview-value">
                      {t.guidedLevels?.length 
                        ? t.guidedLevels.map(level => `${level.grade} ${level.level}`).join(', ')
                        : 'Ninguno'
                      }
                    </span>
                  </div>
                  <div className="overview-item">
                    <span className="overview-label">Clases que Imparte:</span>
                    <span className="overview-value">
                      {taughtClasses.length 
                        ? taughtClasses.map(cls => cls.class_name).join(', ')
                        : 'Ninguna'
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Classes Tab */}
          {activeTab === 'classes' && (
            <div className="tab-content">
              {taughtClasses.length ? (
                <div className="content-section">
                  <h3>Clases Impartidas ({taughtClasses.length})</h3>
                  <div className="classes-table">
                    <div className="table-header">
                      <span>Clase</span>
                      <span>Descripción</span>
                      <span>Nivel</span>
                      <span>Grado</span>
                    </div>
                    {taughtClasses.map((c, index) => (
                      <div key={c.teacher_classesid || c.level_classesid || index} className="table-row">
                        <span>{c.class_name}</span>
                        <span>{c.class_description || '—'}</span>
                        <span>{c.school_level?.level || '—'}</span>
                        <span>{c.school_level?.grade || '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                    <path d="M12 14l9-5-9-5-9 5 9 5z" stroke="#cbd5e1" strokeWidth="2"/>
                    <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" stroke="#cbd5e1" strokeWidth="2"/>
                  </svg>
                  <h4>Sin clases asignadas</h4>
                  <p>No se encontraron clases asignadas a este docente.</p>
                </div>
              )}
            </div>
          )}

          {/* Levels Tab */}
          {activeTab === 'levels' && (
            <div className="tab-content">
              {t.guidedLevels && t.guidedLevels.length ? (
                <div className="content-section">
                  <h3>Niveles Guiados ({t.guidedLevels.length})</h3>
                  <div className="levels-grid">
                    {t.guidedLevels.map(level => (
                      <div key={level.school_levelid} className="level-card">
                        <div className="level-header">
                          <div className="level-grade">{level.grade}</div>
                          <div className="level-type">{level.level}</div>
                        </div>
                        <div className="level-details">
                          <div className="level-stat">
                            <span className="stat-number">{level.classes?.length || 0}</span>
                            <span className="stat-label">Clases del Nivel</span>
                          </div>
                          <div className="level-stat">
                            <span className="stat-number">C$ {level.monthly_payment || '—'}</span>
                            <span className="stat-label">Mensualidad</span>
                          </div>
                        </div>
                        {level.classes && level.classes.length > 0 && (
                          <div className="level-classes">
                            <span className="classes-label">Clases disponibles en este nivel:</span>
                            <div className="classes-list">
                              {level.classes.map(cls => (
                                <span key={cls.level_classesid} className="class-tag">
                                  {cls.class_name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                    <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" stroke="#cbd5e1" strokeWidth="2"/>
                  </svg>
                  <h4>Sin niveles asignados</h4>
                  <p>No se encontraron niveles asignados a este docente como guía.</p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default TeachersInfo