import React, { useContext, useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { SchoolContext } from '../../context/SchoolContext';
import { AuthContext } from '../../context/AuthContext';

const Dashboard = () => {

const { isAuthenticated, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const {
    genders, fetchGenders,
    teachersGenders, fetchTeachersGenders,
    schooLevels, fetchSchoolLevels,
    students, fetchStudents
  } = useContext(SchoolContext);

  const { studentsGradesReport, fetchStudentsGradesReport } = useContext(SchoolContext);

   // Verificar autenticación al cargar el componente
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      //console.log('🔐 No autenticado, redirigiendo al login...');
      navigate('/admin/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Si está cargando la autenticación, mostrar loading
  if (authLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Verificando autenticación...</p>
      </div>
    );
  }

  // Si no está autenticado, no renderizar nada (será redirigido)
  if (!isAuthenticated) {
    return null;
  }

  const [schoolLevelId, setSchoolLevelId] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [studentFilter, setStudentFilter] = useState('');
  
  // Estados para los reportes administrativos
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(null);
  const [reportFilters, setReportFilters] = useState({
    grade: '',
    year: new Date().getFullYear().toString(),
    month: ''
  });

  // Estados para datos de filtros
  const [availableGrades, setAvailableGrades] = useState([]);
  const [availableStudents, setAvailableStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Nuevo estado para el menú de reportes
  const [showReportMenu, setShowReportMenu] = useState(false);
  const [selectedReport, setSelectedReport] = useState('grade-reports'); // Reporte por defecto

  useEffect(() => {
    //console.log('🔄 Iniciando Dashboard - Cargando datos del contexto');
    fetchGenders();
    fetchTeachersGenders();
    fetchSchoolLevels();
    fetchStudents();
  }, [fetchGenders, fetchTeachersGenders, fetchSchoolLevels, fetchStudents]);

  // Obtener grados disponibles DESDE EL CONTEXTO
  useEffect(() => {
    if (schooLevels && schooLevels.length > 0) {
      //console.log('📋 Obteniendo grados desde el contexto...', schooLevels);
      
      const uniqueGrades = [...new Set(schooLevels.map(level => level.grade))]
        .sort((a, b) => {
          const numA = parseInt(a);
          const numB = parseInt(b);
          if (!isNaN(numA) && !isNaN(numB)) {
            return numA - numB;
          }
          return a.localeCompare(b);
        });
      
      //console.log('✅ Grados disponibles desde contexto:', uniqueGrades);
      setAvailableGrades(uniqueGrades);
    } else {
      //console.log('⏳ Esperando que se carguen los grados en el contexto...');
      setAvailableGrades([]);
    }
  }, [schooLevels]);

  // Obtener estudiantes disponibles DESDE EL CONTEXTO
  useEffect(() => {
    if (students && students.length > 0) {
      //console.log('👥 Obteniendo estudiantes desde el contexto...', students);
      
      const formattedStudents = students.map(student => ({
        studentid: student.studentid,
        first_name: student.first_name || '',
        middle_name: student.middle_name || '',
        last_name: student.last_name || '',
        second_last_name: student.second_last_name || ''
      }));
      
      //console.log(`✅ ${formattedStudents.length} estudiantes disponibles desde contexto`);
      setAvailableStudents(formattedStudents);
    } else {
      //console.log('⏳ Esperando que se carguen los estudiantes en el contexto...');
      setAvailableStudents([]);
    }
  }, [students]);

  const loadReport = async () => {
    if (!schoolLevelId) {
      //console.log('⚠️ Selecciona un aula primero');
      return;
    }
    //console.log('📊 Cargando boletín para aula:', schoolLevelId);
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

  const malePercentage = totalStudents > 0
    ? Math.round((maleCount / totalStudents) * 100)
    : 0;

  const femalePercentage = totalStudents > 0
    ? Math.round((femaleCount / totalStudents) * 100)
    : 0;

  const totalTeachers = teachersGenders?.totalTeachers ?? 0;

  // --- FUNCIONES PARA EL MENÚ DE REPORTES ---
  const toggleReportMenu = () => {
    setShowReportMenu(!showReportMenu);
  };

  const selectReportType = (reportType) => {
    setSelectedReport(reportType);
    setShowReportMenu(false);
  };

  const openReportModal = () => {
    setSelectedReportType(selectedReport);
    setShowReportModal(true);
    setReportFilters({
      grade: '',
      year: new Date().getFullYear().toString(),
      month: ''
    });
    //console.log(`📊 Abriendo modal para: ${selectedReport}`);
  };

  // Función auxiliar para descripción de grados
  const getGradeLevelDescription = (grade) => {
    const levels = {
      '1': 'Primaria',
      '2': 'Primaria', 
      '3': 'Primaria',
      '4': 'Primaria',
      '5': 'Primaria',
      '6': 'Primaria',
      '7': 'Secundaria',
      '8': 'Secundaria',
      '9': 'Secundaria',
      '10': 'Bachillerato',
      '11': 'Bachillerato'
    };
    return levels[grade] || '';
  };

  // FUNCIÓN MEJORADA PARA GENERAR REPORTES
  const generateAdminReport = async (format) => {
    if (!selectedReportType) return;

    setIsLoading(true);
    setGeneratingReport(format);
    
    try {
      const baseUrl = import.meta.env.VITE_LOCAL_HOST_API_URL;
      let endpoint = '';
      let filename = '';

      const queryParams = new URLSearchParams();
      
      //console.log('🔍 Filtros aplicados:', reportFilters);
      //console.log('📋 Grados disponibles:', availableGrades);

      if (reportFilters.grade && (selectedReportType === 'grade-reports' || selectedReportType === 'students-tutors')) {
        const cleanGrade = reportFilters.grade.trim();
        queryParams.append('grade', cleanGrade);
        //console.log('🎯 Filtro grado aplicado (limpio):', cleanGrade);
      }
      
      if (reportFilters.year) {
        queryParams.append('year', reportFilters.year);
        //console.log('🎯 Filtro año aplicado:', reportFilters.year);
      }
      
      if (reportFilters.month && selectedReportType === 'payments') {
        queryParams.append('month', reportFilters.month);
        //console.log('🎯 Filtro mes aplicado:', reportFilters.month);
      }

      const queryString = queryParams.toString();
      const urlWithParams = queryString ? `?${queryString}` : '';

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
      //console.log('🔗 Generando reporte URL completa:', fullUrl);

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
        //console.error('❌ Error en respuesta:', response.status, errorText);
        
        if (response.status === 200 && errorText.includes('No hay datos')) {
          alert('⚠️ No se encontraron datos para los filtros aplicados');
          return;
        }
        
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const blob = await response.blob();
      
      if (blob.size === 0) {
        throw new Error('El archivo recibido está vacío');
      }

      //console.log('✅ Archivo recibido, tamaño:', blob.size, 'bytes');

      const urlBlob = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlBlob;
      
      const extension = format === 'excel' ? 'xlsx' : 'pdf';
      const timestamp = new Date().toISOString().split('T')[0];
      
      let filterInfo = '';
      if (reportFilters.grade) {
        filterInfo = `-${reportFilters.grade.replace(/\s+/g, '')}`;
      }
      if (reportFilters.year) {
        filterInfo += `-${reportFilters.year}`;
      }
      
      link.setAttribute('download', `${filename}${filterInfo}-${timestamp}.${extension}`);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setTimeout(() => {
        window.URL.revokeObjectURL(urlBlob);
      }, 100);

      //console.log('✅ Reporte administrativo descargado exitosamente');
      alert(`✅ Reporte ${getReportTypeName(selectedReportType)} generado exitosamente`);
      closeReportModal();
    } catch (error) {
      console.error(`❌ Error generando reporte administrativo:`, error);
      
      if (error.message.includes('No se encontraron')) {
        alert(`⚠️ ${error.message}`);
      } else {
        alert(`❌ Error al generar el reporte: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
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

  const getReportDisplayName = (type) => {
    const names = {
      'grade-reports': 'Reporte de Boletines',
      'students-tutors': 'Estudiantes y Tutores',
      'teachers-classes': 'Maestros y Clases',
      'payments': 'Pagos de Mensualidades',
      'debtors': 'Reporte de Deudores'
    };
    return names[type] || 'Reporte';
  };

  const handleFilterChange = (filterName, value) => {
    setReportFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    console.log(`🔧 Filtro actualizado: ${filterName} = ${value}`);
  };

  const closeReportModal = () => {
    setShowReportModal(false);
    setSelectedReportType(null);
    setGeneratingReport(null);
    setIsLoading(false);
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

        {/* SECCIÓN DE REPORTES ADMINISTRATIVOS SIMPLIFICADA */}
        <div className="report-box">
          <div className="report-card">
            <div className="card-header">
              <h4>Reportes Administrativos</h4>
              <div className="report-menu-container">
                <span 
                  className="dots report-menu-trigger"
                  onClick={toggleReportMenu}
                >•••</span>
                {showReportMenu && (
                  <div className="report-menu-dropdown">
                    <div 
                      className={`report-menu-item ${selectedReport === 'grade-reports' ? 'selected' : ''}`}
                      onClick={() => selectReportType('grade-reports')}
                    >
                      Reporte de Boletines
                    </div>
                    <div 
                      className={`report-menu-item ${selectedReport === 'students-tutors' ? 'selected' : ''}`}
                      onClick={() => selectReportType('students-tutors')}
                    >
                      Estudiantes y Tutores
                    </div>
                    <div 
                      className={`report-menu-item ${selectedReport === 'teachers-classes' ? 'selected' : ''}`}
                      onClick={() => selectReportType('teachers-classes')}
                    >
                      Maestros y Clases
                    </div>
                    <div 
                      className={`report-menu-item ${selectedReport === 'payments' ? 'selected' : ''}`}
                      onClick={() => selectReportType('payments')}
                    >
                      Pagos de Mensualidades
                    </div>
                    <div 
                      className={`report-menu-item ${selectedReport === 'debtors' ? 'selected' : ''}`}
                      onClick={() => selectReportType('debtors')}
                    >
                      Reporte de Deudores
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* SOLO UN BOTÓN SEGÚN LA SELECCIÓN */}
            <div className="single-report-option">
              <div 
                className="report-option-card single"
                onClick={openReportModal}
              >
                <div className="report-icon">
                  {selectedReport === 'grade-reports' && (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  )}
                  {selectedReport === 'students-tutors' && (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  )}
                  {selectedReport === 'teachers-classes' && (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M12 14l9-5-9-5-9 5 9 5z" stroke="currentColor" strokeWidth="2"/>
                      <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" stroke="currentColor" strokeWidth="2"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                    </svg>
                  )}
                  {selectedReport === 'payments' && (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  )}
                  {selectedReport === 'debtors' && (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  )}
                </div>
                <div className="report-content">
                  <h3>{getReportDisplayName(selectedReport)}</h3>
                  <p>Haz clic para generar este reporte</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal para Reportes Administrativos (se mantiene igual) */}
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
                    
                    <div className="filter-input-group">
                      <label>Grado:</label>
                      <select
                        value={reportFilters.grade}
                        onChange={(e) => handleFilterChange('grade', e.target.value)}
                        className="filter-input"
                        disabled={isLoading}
                      >
                        <option value="">Todos los grados</option>
                        {availableGrades.length > 0 ? (
                          availableGrades.map(grade => (
                            <option key={grade} value={grade}>
                              {grade} {getGradeLevelDescription(grade)}
                            </option>
                          ))
                        ) : (
                          <option value="" disabled>
                            {schooLevels && schooLevels.length === 0 ? 'No hay grados disponibles' : 'Cargando grados...'}
                          </option>
                        )}
                      </select>
                      <small style={{
                        color: availableGrades.length === 0 ? 'orange' : 'green', 
                        display: 'block', 
                        marginTop: '5px',
                        fontSize: '0.8rem'
                      }}>
                        {availableGrades.length === 0 
                          ? (schooLevels && schooLevels.length === 0 ? 'No hay grados en el sistema' : 'Cargando grados...')
                          : `${availableGrades.length} grados disponibles`}
                      </small>
                    </div>

                    <div className="filter-input-group">
                      <label>Año:</label>
                      <select
                        value={reportFilters.year}
                        onChange={(e) => handleFilterChange('year', e.target.value)}
                        className="filter-input"
                        disabled={isLoading}
                      >
                        {years.map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div style={{ 
                    marginTop: '10px', 
                    padding: '8px', 
                    backgroundColor: '#f5f5f5', 
                    borderRadius: '4px',
                    fontSize: '0.8rem'
                  }}>
                    <strong>Información de filtros:</strong><br/>
                    • Grado seleccionado: {reportFilters.grade || 'Todos'}<br/>
                    • Año seleccionado: {reportFilters.year}<br/>
                    • Grados disponibles en sistema: {schooLevels?.length || 0}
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
                        disabled={isLoading}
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
                        disabled={isLoading}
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

              {(selectedReportType === 'teachers-classes' || selectedReportType === 'debtors') && (
                <div className="filters-section">
                  <p className="filters-instruction">
                    Este reporte no requiere filtros. Se generará con todos los datos disponibles.
                  </p>
                </div>
              )}

              <p>Selecciona el formato de descarga:</p>
              <div className="format-options">
                <button 
                  className={`format-btn ${generatingReport === 'excel' ? 'loading' : ''}`}
                  onClick={() => generateAdminReport('excel')}
                  disabled={generatingReport || isLoading}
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
                  disabled={generatingReport || isLoading}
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

              {isLoading && (
                <div className="loading-overlay">
                  <div className="spinner"></div>
                  <p>Procesando solicitud...</p>
                </div>
              )}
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