import React, { useContext, useEffect, useState } from 'react';
import { SchoolContext } from '../../context/SchoolContext';
import './Students.css';
import { useNavigate } from 'react-router-dom';

const Students = () => {
  const { students, fetchStudents, toggleStudentStatus } = useContext(SchoolContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [tuitionFilter, setTuitionFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  useEffect(() => {
    const loadStudents = async () => {
      setLoading(true);
      await fetchStudents();
      setLoading(false);
    };
    loadStudents();
  }, [fetchStudents]);

  const navigate = useNavigate();

  const goToAddStudent = () => {
    navigate('/students/add');
  };

  const goToUpdateStudent = (studentid) => {
    navigate(`/students/update/${studentid}`)
  };

  // 👉 ORDENAR: primero activos, luego inactivos
  const sortedStudents = [...students].sort((a, b) => {
    return (b.status === true) - (a.status === true);
  });

  // Obtener grados únicos
  const uniqueGrades = [...new Set(sortedStudents
    .map(student => student.grade)
    .filter(grade => grade && grade.trim() !== '')
  )].sort();

  // Obtener años de matrícula únicos
  const uniqueTuitionYears = [...new Set(sortedStudents
    .map(student => student.tuition_date ? new Date(student.tuition_date).getFullYear() : null)
    .filter(year => year !== null)
  )].sort((a, b) => b - a);

  // Filtrar estudiantes
  const filteredStudents = sortedStudents.filter(student => {
    const fullName = student.student_name?.toLowerCase() || '';
    const code = student.code_MINED?.toLowerCase() || '';
    const search = searchTerm.toLowerCase();

    const matchesSearch = fullName.includes(search) || code.includes(search);
    const matchesGrade = !gradeFilter || student.grade === gradeFilter;

    const studentTuitionYear = student.tuition_date ? new Date(student.tuition_date).getFullYear() : null;
    const matchesTuition = !tuitionFilter || studentTuitionYear === parseInt(tuitionFilter);

    return matchesSearch && matchesGrade && matchesTuition;
  });

  // Formato de fecha
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-NI');
  };

  const getStatusBadge = (status) => {
    return status ? 'Activo' : 'Inactivo';
  };

  const clearFilters = () => {
    setSearchTerm('');
    setGradeFilter('');
    setTuitionFilter('');
  };

  const openModal = (studentid) => {
    setSelectedStudentId(studentid);
    setModalOpen(true);
  };

  // Cerrar modal
  const closeModal = () => {
    setModalOpen(false);
    setSelectedStudentId(null);
  };  

  const confirmToggleStatus = async () => {
    if (!selectedStudentId) return;

    const result = await toggleStudentStatus(selectedStudentId);
    if (result.success) {
      await fetchStudents();
    } else {
      alert("Error al cambiar estado");
    }

    closeModal();
  }

  if (loading) {
    return (
      <div className='students-page'>
        <div className="student-page__head">
          <h1>Estudiantes</h1>
        </div>
        <div className="student-page__content">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Cargando estudiantes...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='students-page'>
      <div className="student-page__head">
        <h1>Estudiantes</h1>
        <div className="student-page__actions">
          Matricular
          <button className="btn-add__student" title="Agregar estudiante" onClick={goToAddStudent}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2" />
            </svg>
          </button>
        </div>
      </div>
      
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Confirmación</h3>
            <p>¿Seguro que deseas cambiar el estado de este estudiante?</p>
            <div className="modal-actions">
              <button className="btn-confirm" onClick={confirmToggleStatus}>Sí, cambiar</button>
              <button className="btn-cancel" onClick={closeModal}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
      
      <div className="student-page__content">
        <div className="student-section">
          <div className="student-header">
            <h3>Lista de Estudiantes ({filteredStudents.length})</h3>

            <div className="student-tools">
              <div className="search-wrapper_tb">
                <input
                  className="search-box_tb"
                  placeholder="Buscar por nombre o código MINED"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                </svg>
              </div>

              {/* Filtros */}
              <select className="filter-select" value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)}>
                <option value="">Todos los grados</option>
                {uniqueGrades.map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>

              <select className="filter-select" value={tuitionFilter} onChange={(e) => setTuitionFilter(e.target.value)}>
                <option value="">Todos los años</option>
                {uniqueTuitionYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>

              {(searchTerm || gradeFilter || tuitionFilter) && (
                <button className="btn-clear-filters" onClick={clearFilters} title="Limpiar filtros">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* CONTENEDOR RESPONSIVE PARA LA TABLA */}
          <div className="table-responsive-container" id="students-table-container">
            <table className='students-table'>
              <thead>
                <tr>
                  <th style={{ width: '50px' }}>No</th>
                  <th style={{ minWidth: '200px' }}>Estudiante</th>
                  <th style={{ minWidth: '120px' }}>Código MINED</th>
                  <th style={{ minWidth: '80px' }}>Grado</th>
                  <th style={{ minWidth: '100px' }}>Fecha Nac.</th>
                  <th style={{ minWidth: '100px' }}>Teléfono</th>
                  <th style={{ minWidth: '90px' }}>Estado</th>
                  <th style={{ minWidth: '90px' }}>Matrícula</th>
                  <th style={{ minWidth: '140px' }}>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '2rem' }}>
                      {searchTerm || gradeFilter || tuitionFilter
                        ? 'No se encontraron estudiantes con los filtros aplicados.'
                        : 'No hay estudiantes registrados.'
                      }
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student, index) => (
                    <tr key={student.studentid}>
                      <td style={{ color: "black" }}>{String(index + 1).padStart(2, '0')}</td>
                      <td style={{ color: "black" }}>{student.student_name || 'Sin nombre'}</td>
                      <td>{student.code_MINED || '—'}</td>
                      <td>{student.grade || '—'}</td>
                      <td>{formatDate(student.birth_date) || '—'}</td>
                      <td>{student.phone_number || '—'}</td>

                      <td>
                        <span className={`status-badge ${student.status ? 'active' : 'inactive'}`}>
                          {getStatusBadge(student.status)}
                        </span>
                      </td>

                      <td>{student.tuition_date ? new Date(student.tuition_date).getFullYear() : '—'}</td>

                      <td style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-start' }}>
                        {/* Editar */}
                        <button
                          className="btn-action"
                          title="Editar estudiante"
                          onClick={() => goToUpdateStudent(student.studentid)}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-pen" viewBox="0 0 16 16">
                            <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z" />
                          </svg>
                        </button>

                        {/* Cambiar Estado */}
                        <button
                          className="btn-action btn-delete"
                          title="Cambiar estado"
                          onClick={() => openModal(student.studentid)}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-box-arrow-right" viewBox="0 0 16 16">
                            <path fillRule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0z" />
                            <path fillRule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z" />
                          </svg>
                        </button>

                        {/* Ver */}
                        <button
                          className="btn-action btn-view"
                          title="Ver estudiante"
                          onClick={() => navigate(`/students/${student.studentid}`)}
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
    </div>
  );
};

export default Students;