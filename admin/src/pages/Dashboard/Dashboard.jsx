import React, { useContext, useEffect, useState, useMemo } from 'react'
import './Dashboard.css'
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { SchoolContext } from '../../context/SchoolContext';

const Dashboard = () => {

  const {
    genders, fetchGenders,
    teachersGenders, fetchTeachersGenders,
    schooLevels, fetchSchoolLevels
  } = useContext(SchoolContext);

  const { studentsGradesReport, fetchStudentsGradesReport } = useContext(SchoolContext);

  const [schoolLevelId, setSchoolLevelId] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [studentFilter, setStudentFilter] = useState('');
  
  // Estados para los reportes administrativos
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(null);
  const [reportFilters, setReportFilters] = useState({
    studentName: '',
    grade: '',
    year: '',
    month: ''
  });

  // Estados para datos de filtros
  const [availableGrades, setAvailableGrades] = useState([]);
  const [availableStudents, setAvailableStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);

  useEffect(() => {
    fetchGenders();
    fetchTeachersGenders();
    fetchSchoolLevels();
    fetchAvailableGrades();
    fetchAvailableStudents();
  }, [fetchGenders, fetchTeachersGenders, fetchSchoolLevels]);

  // Obtener grados disponibles
  const fetchAvailableGrades = async () => {
    try {
      const { data, error } = await supabase
        .from('school_levels')
        .select('grade')
        .order('grade');
      
      if (!error && data) {
        const uniqueGrades = [...new Set(data.map(item => item.grade))].sort();
        setAvailableGrades(uniqueGrades);
      }
    } catch (error) {
      console.error('Error fetching grades:', error);
    }
  };

  // Obtener estudiantes disponibles para búsqueda
  const fetchAvailableStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('studentid, first_name, middle_name, last_name, second_last_name')
        .eq('status', true)
        .order('first_name');
      
      if (!error && data) {
        setAvailableStudents(data);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  // Filtrar estudiantes según búsqueda
  useEffect(() => {
    if (reportFilters.studentName) {
      const filtered = availableStudents.filter(student => {
        const fullName = `${student.first_name} ${student.middle_name} ${student.last_name} ${student.second_last_name}`
          .toLowerCase()
          .normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // Remover acentos
        const searchTerm = reportFilters.studentName
          .toLowerCase()
          .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return fullName.includes(searchTerm);
      });
      setFilteredStudents(filtered);
    } else {
      setFilteredStudents([]);
    }
  }, [reportFilters.studentName, availableStudents]);

  const loadReport = async () => {
    if (!schoolLevelId) return;
    await fetchStudentsGradesReport(Number(schoolLevelId));
  };

  // derive list of classes (subjects) available in the current report
  const availableClasses = useMemo(() => {
    if (!studentsGradesReport || !Array.isArray(studentsGradesReport)) return [];
    const setClasses = new Set();
    studentsGradesReport.forEach(s => {
      const report = s.report || {};
      Object.keys(report).forEach(cn => setClasses.add(cn));
    });
    return Array.from(setClasses).sort();
  }, [studentsGradesReport]);

  // filtered students according to filters
  const filteredStudentsTable = useMemo(() => {
    if (!studentsGradesReport) return [];
    return studentsGradesReport.filter(s => {
      const student = s.student || {};
      const fullName = `${student.first_name || ''} ${student.middle_name || ''} ${student.last_name || ''} ${student.second_last_name || ''}`.toLowerCase();

      if (studentFilter && !fullName.includes(studentFilter.toLowerCase())) return false;

      if (classFilter) {
        const hasClass = !!(s.report && Object.prototype.hasOwnProperty.call(s.report, classFilter));
        if (!hasClass) return false;
      }

      return true;
    });
  }, [studentsGradesReport, studentFilter, classFilter]);

  const maleCount = genders?.data?.male ?? 0;
  const femaleCount = genders?.data?.female ?? 0;
  const totalStudents = genders?.data?.total ?? (maleCount + femaleCount);

  // Porcentajes calculados DESPUÉS de tener el total
  const malePercentage = totalStudents > 0
    ? Math.round((maleCount / totalStudents) * 100)
    : 0;

  const femalePercentage = totalStudents > 0
    ? Math.round((femaleCount / totalStudents) * 100)
    : 0;

  const totalTeachers = teachersGenders?.totalTeachers ?? 0;

  // --- FUNCIONES PARA REPORTES ADMINISTRATIVOS ---
  const openReportModal = (reportType) => {
    setSelectedReportType(reportType);
    setShowReportModal(true);
    // Resetear filtros al abrir el modal
    setReportFilters({
      studentName: '',
      grade: '',
      year: new Date().getFullYear().toString(),
      month: ''
    });
  };

  const closeReportModal = () => {
    setShowReportModal(false);
    setSelectedReportType(null);
    setGeneratingReport(null);
    setFilteredStudents([]);
  };

  const handleStudentSelect = (student) => {
    setReportFilters(prev => ({
      ...prev,
      studentName: `${student.first_name} ${student.middle_name} ${student.last_name} ${student.second_last_name}`
    }));
    setFilteredStudents([]);
  };

  const generateAdminReport = async (format) => {
    if (!selectedReportType) return;

    setGeneratingReport(format);
    try {
      const baseUrl = import.meta.env.VITE_LOCAL_HOST_API_URL;
      let endpoint = '';
      let filename = '';

      // Construir query string con filtros
      const queryParams = new URLSearchParams();
      
      // Agregar filtros según el tipo de reporte
      if (reportFilters.studentName && (selectedReportType === 'grade-reports' || selectedReportType === 'students-tutors')) {
        // Buscar el studentId basado en el nombre
        const selectedStudent = availableStudents.find(student => {
          const fullName = `${student.first_name} ${student.middle_name} ${student.last_name} ${student.second_last_name}`;
          return fullName === reportFilters.studentName;
        });
        if (selectedStudent) {
          queryParams.append('studentId', selectedStudent.studentid);
        }
      }
      if (reportFilters.grade && (selectedReportType === 'grade-reports' || selectedReportType === 'students-tutors')) {
        queryParams.append('grade', reportFilters.grade);
      }
      if (reportFilters.year) {
        queryParams.append('year', reportFilters.year);
      }
      if (reportFilters.month && selectedReportType === 'payments') {
        queryParams.append('month', reportFilters.month);
      }

      const queryString = queryParams.toString();
      const urlWithParams = queryString ? `?${queryString}` : '';

      // Definir endpoints para cada tipo de reporte
      switch (selectedReportType) {
        case 'grade-reports':
          endpoint = `/api/admin/reports/grade-reports/${format}${urlWithParams}`;
          filename = `reporte-boletines`;
          break;
        case 'students-tutors':
          endpoint = `/api/admin/reports/students-tutors/${format}${urlWithParams}`;
          filename = `reporte-estudiantes-tutores`;
          break;
        case 'teachers-classes':
          endpoint = `/api/admin/reports/teachers-classes/${format}`;
          filename = `reporte-maestros-clases`;
          break;
        case 'payments':
          endpoint = `/api/admin/reports/payments/${format}${urlWithParams}`;
          filename = `reporte-pagos`;
          break;
        case 'debtors':
          endpoint = `/api/admin/reports/debtors/${format}`;
          filename = `reporte-deudores`;
          break;
        default:
          throw new Error('Tipo de reporte no válido');
      }

      const fullUrl = `${baseUrl}${endpoint}`;
      console.log('🔗 Generando reporte:', fullUrl);

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Accept': format === 'excel' 
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
            : 'application/pdf',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const blob = await response.blob();
      
      if (blob.size === 0) {
        throw new Error('El archivo recibido está vacío');
      }

      // Crear enlace de descarga
      const urlBlob = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlBlob;
      // Determinar la extensión correcta
const extension = format === 'excel' ? 'xlsx' : format;
link.setAttribute('download', `${filename}-${new Date().toISOString().split('T')[0]}.${extension}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      // Limpiar el objeto URL
      setTimeout(() => {
        window.URL.revokeObjectURL(urlBlob);
      }, 100);

      console.log('✅ Reporte administrativo descargado exitosamente');
      alert(`Reporte ${getReportTypeName(selectedReportType)} generado exitosamente`);
      closeReportModal();
    } catch (error) {
      console.error(`❌ Error generando reporte administrativo:`, error);
      alert(`Error al generar el reporte: ${error.message}`);
    } finally {
      setGeneratingReport(null);
    }
  };

  const getReportTypeName = (type) => {
    const names = {
      'grade-reports': 'de Boletines',
      'students-tutors': 'de Estudiantes y Tutores',
      'teachers-classes': 'de Maestros y Clases',
      'payments': 'de Pagos',
      'debtors': 'de Deudores',
      'individual-grades': 'de Notas Individuales'
    };
    return names[type] || 'Desconocido';
  };

  const handleFilterChange = (filterName, value) => {
    setReportFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  // Obtener años para el filtro (últimos 5 años)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
  
  return (
    <div className='dashboard-box'>
      <div className="class-info">
        <div className="info-box students-box">
          <div className="box-header">
            <h3>Estudiantes</h3>
            <span className="dots">•••</span>
          </div>
          <div className="gender-info__box">
            <div className="gender-item">
              <div className="chart-container">
                <CircularProgressbar
                  value={malePercentage}
                  text={`${malePercentage}%`}
                  styles={buildStyles({
                    textColor: "#333",
                    pathColor: "#B9B3FF",
                    trailColor: "#EAE8FF",
                    textSize: "24px",
                  })}
                />
              </div>
              <p className="gender-label">
                <span className="male-color">●</span> {maleCount.toLocaleString()} (Hombres)
              </p>
            </div>

            <div className="gender-item">
              <div className="chart-container">
                <CircularProgressbar
                  value={femalePercentage}
                  text={`${femalePercentage}%`}
                  styles={buildStyles({
                    textColor: "#333",
                    pathColor: "#FFE083",
                    trailColor: "#FFF8D6",
                    textSize: "24px",
                  })}
                />
              </div>
              <p className="gender-label">
                <span className="female-color">●</span> {femaleCount.toLocaleString()} (Mujeres)
              </p>
            </div>
          </div>
        </div>

        <div className="quantity-info__box">
          <div className="stat-card yellow">
            <div className="card-header">
              <h4>Estudiantes</h4>
              <span className="dots">•••</span>
            </div>
            <h2>{totalStudents.toLocaleString()}</h2>
          </div>
          <div className="stat-card purple">
            <div className="card-header">
              <h4>Maestros</h4>
              <span className="dots">•••</span>
            </div>
            <h2>{totalTeachers.toLocaleString()}</h2>
          </div>
        </div>

        {/* SECCIÓN DE REPORTES ADMINISTRATIVOS ACTUALIZADA */}
        <div className="report-box">
          <div className="report-card">
            <div className="card-header">
              <h4>Reportes Administrativos</h4>
              <span className="dots">•••</span>
            </div>
            <div className="report-options-grid">
              <div 
                className="report-option-card"
                onClick={() => openReportModal('grade-reports')}
              >
                <div className="report-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <div className="report-content">
                  <h3>Reporte de Boletines</h3>
                  <p>Calificaciones por alumno o grado</p>
                </div>
              </div>
              
              <div 
                className="report-option-card"
                onClick={() => openReportModal('students-tutors')}
              >
                <div className="report-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <div className="report-content">
                  <h3>Estudiantes y Tutores</h3>
                  <p>Información completa con años de matrícula</p>
                </div>
              </div>

              <div 
                className="report-option-card"
                onClick={() => openReportModal('teachers-classes')}
              >
                <div className="report-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12 14l9-5-9-5-9 5 9 5z" stroke="currentColor" strokeWidth="2"/>
                    <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" stroke="currentColor" strokeWidth="2"/>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                  </svg>
                </div>
                <div className="report-content">
                  <h3>Maestros y Clases</h3>
                  <p>Personal docente y asignaturas relacionadas</p>
                </div>
              </div>

              <div 
                className="report-option-card"
                onClick={() => openReportModal('payments')}
              >
                <div className="report-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <div className="report-content">
                  <h3>Pagos de Mensualidades</h3>
                  <p>Registro de pagos y estados</p>
                </div>
              </div>

              <div 
                className="report-option-card"
                onClick={() => openReportModal('debtors')}
              >
                <div className="report-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <div className="report-content">
                  <h3>Reporte de Deudores</h3>
                  <p>Estudiantes con pagos pendientes</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal para Reportes Administrativos */}
      {showReportModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Generar Reporte - {getReportTypeName(selectedReportType)}</h3>
              <button className="modal-close" onClick={closeReportModal}>×</button>
            </div>
            <div className="modal-body">
              
              {/* Filtros específicos para cada tipo de reporte */}
              {(selectedReportType === 'grade-reports' || selectedReportType === 'students-tutors') && (
                <div className="filters-section">
                  <p className="filters-instruction">Filtros opcionales:</p>
                  <div className="filter-inputs">
                    
                    {/* Búsqueda por nombre de estudiante */}
                    <div className="filter-input-group">
                      <label>Nombre del Estudiante:</label>
                      <div className="search-input-wrapper">
                        <input
                          type="text"
                          value={reportFilters.studentName}
                          onChange={(e) => handleFilterChange('studentName', e.target.value)}
                          className="filter-input"
                          placeholder="Buscar por nombre..."
                        />
                        {filteredStudents.length > 0 && (
                          <div className="search-results">
                            {filteredStudents.slice(0, 5).map(student => (
                              <div 
                                key={student.studentid}
                                className="search-result-item"
                                onClick={() => handleStudentSelect(student)}
                              >
                                {student.first_name} {student.middle_name} {student.last_name} {student.second_last_name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Selector de grado */}
                    <div className="filter-input-group">
                      <label>Grado:</label>
                      <select
                        value={reportFilters.grade}
                        onChange={(e) => handleFilterChange('grade', e.target.value)}
                        className="filter-input"
                      >
                        <option value="">Todos los grados</option>
                        {availableGrades.map(grade => (
                          <option key={grade} value={grade}>{grade}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {selectedReportType === 'payments' && (
                <div className="filters-section">
                  <p className="filters-instruction">Filtros opcionales:</p>
                  <div className="filter-inputs">
                    <div className="filter-input-group">
                      <label>Año:</label>
                      <select
                        value={reportFilters.year}
                        onChange={(e) => handleFilterChange('year', e.target.value)}
                        className="filter-input"
                      >
                        {years.map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>

                    <div className="filter-input-group">
                      <label>Mes:</label>
                      <select
                        value={reportFilters.month}
                        onChange={(e) => handleFilterChange('month', e.target.value)}
                        className="filter-input"
                      >
                        <option value="">Todos los meses</option>
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {new Date(2000, i).toLocaleDateString('es-ES', { month: 'long' })}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <p>Selecciona el formato de descarga:</p>
              <div className="format-options">
                <button 
                  className={`format-btn ${generatingReport === 'excel' ? 'loading' : ''}`}
                  onClick={() => generateAdminReport('excel')}
                  disabled={generatingReport}
                >
                  {generatingReport === 'excel' ? (
                    <>
                      <div className="spinner small"></div>
                      Generando Excel...
                    </>
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="2"/>
                        <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2"/>
                        <path d="M16 13H8" stroke="currentColor" strokeWidth="2"/>
                        <path d="M16 17H8" stroke="currentColor" strokeWidth="2"/>
                        <path d="M10 9H8" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Descargar Excel
                    </>
                  )}
                </button>
                
                <button 
                  className={`format-btn ${generatingReport === 'pdf' ? 'loading' : ''}`}
                  onClick={() => generateAdminReport('pdf')}
                  disabled={generatingReport}
                >
                  {generatingReport === 'pdf' ? (
                    <>
                      <div className="spinner small"></div>
                      Generando PDF...
                    </>
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="2"/>
                        <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2"/>
                        <path d="M16 13H8" stroke="currentColor" strokeWidth="2"/>
                        <path d="M16 17H8" stroke="currentColor" strokeWidth="2"/>
                        <path d="M10 9H8" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Descargar PDF
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="attendance-section">
        <div className="attendance-header">
          <h3>Lista de notas por parcial</h3>
          <div className="attendance-tools">
            <div className="report-load">
              <label>Seleccionar Aula:</label>
              <select 
                value={schoolLevelId} 
                onChange={e => setSchoolLevelId(e.target.value)}
                className="school-level-select"
              >
                <option value="">Seleccionar aula</option>
                {schooLevels.map(level => (
                  <option key={level.school_levelid} value={level.school_levelid}>
                    {level.grade} - {level.level}
                  </option>
                ))}
              </select>
              <button onClick={loadReport}>Cargar Boletín</button>
            </div>

            <div className="search-wrapper_tb">
              <input
                className="search-box_tb"
                placeholder="Buscar por nombre"
                value={studentFilter}
                onChange={e => setStudentFilter(e.target.value)}
              />
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </div>
          </div>
        </div>
        <table className='grades-table'>
          <thead>
            <tr>
              <th style={{ width: '40px' }}>No</th>
              <th>Estudiante</th>
              <th style={{ width: '80px' }}>I P</th>
              <th style={{ width: '80px' }}>II P</th>
              <th style={{ width: '80px' }}>III P</th>
              <th style={{ width: '80px' }}>IV P</th>
              <th style={{ width: '120px' }}>Promedio Anual</th>
            </tr>
          </thead>
          <tbody>
            {(!filteredStudentsTable || filteredStudentsTable.length === 0) ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '20px' }}>
                  {schoolLevelId 
                    ? "No hay datos para el aula seleccionada." 
                    : "Selecciona un aula y presiona 'Cargar Boletín'."}
                </td>
              </tr>
            ) : (
              filteredStudentsTable.map((s, idx) => {
                const student = s.student || {};
                const fullName = `${student.first_name || ''} ${student.middle_name || ''} ${student.last_name || ''} ${student.second_last_name || ''}`.trim();
                const subjects = s.report ? Object.entries(s.report) : [];

                return (
                  <React.Fragment key={s.student_tuitionid || student.studentid || idx}>
                    <tr className="student-row">
                      <td style={{ color: 'black' }}><strong>{String(idx + 1).padStart(2, '0')}</strong></td>
                      <td style={{ color: 'black' }}><strong>{fullName}</strong></td>
                      <td colSpan={5}></td>
                    </tr>

                    {subjects.length === 0 ? (
                      <tr>
                        <td></td>
                        <td colSpan={6} style={{ paddingLeft: '30px' }}>No hay materias registradas para este alumno.</td>
                      </tr>
                    ) : (
                      subjects.map(([subjectName, data], sidx) => (
                        <tr className="subject-row" key={subjectName + sidx}>
                          <td></td>
                          <td style={{ paddingLeft: '30px' }}>{subjectName}</td>
                          <td>{data?.['I P'] ?? (data?.['I Parcial'] ?? (data?.['I'] ?? '-'))}</td>
                          <td>{data?.['II P'] ?? data?.['II'] ?? '-'}</td>
                          <td>{data?.['III P'] ?? data?.['III'] ?? '-'}</td>
                          <td>{data?.['IV P'] ?? data?.['IV'] ?? '-'}</td>
                          <td>{data?.annual_average ?? '-'}</td>
                        </tr>
                      ))
                    )}
                  </React.Fragment>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Dashboard