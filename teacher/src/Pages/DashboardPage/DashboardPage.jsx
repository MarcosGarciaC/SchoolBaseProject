import React, { useContext, useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./DashboardPage.css";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { SchoolContext } from '../../context/SchoolContext.jsx';
import axios from 'axios';

const DashboardPage = () => {
  const { assistances, fetchAssistances, updateAssistanceStatus, genders, fetchGenders } = useContext(SchoolContext);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [openMenu, setOpenMenu] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState(null);
  const [reportDates, setReportDates] = useState({
    startDate: '',
    endDate: ''
  });
  const [selectedPartial, setSelectedPartial] = useState('all'); // Nuevo estado para parciales

  // Obtener datos de la navegación y para redirección
  const location = useLocation();
  const navigate = useNavigate();

  const studentsMenuRef = useRef(null);
  const quantityMenuRef = useRef(null);
  const reportsMenuRef = useRef(null);

  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const getTodayAtMidnight = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  };

  const [selectedDate, setSelectedDate] = useState(getTodayAtMidnight());

  // Obtener datos del state O del localStorage como fallback
  const { selectedClass: stateClass, selectedClassName: stateClassName, schoolLevelID: stateSchoolLevelID } = location.state || {};

  // Usar state si existe, sino usar localStorage
  const levelClassId = stateClass || localStorage.getItem('selectedClass');
  const schoolLevelId = stateSchoolLevelID || localStorage.getItem('schoolLevelID');
  const class_name = stateClassName || localStorage.getItem('selectedClassName');

  // Guardar en localStorage si vinieron por state (para persistencia al recargar)
  useEffect(() => {
    if (stateClass && stateClassName && stateSchoolLevelID) {
      localStorage.setItem('selectedClass', stateClass);
      localStorage.setItem('selectedClassName', stateClassName);
      localStorage.setItem('schoolLevelID', stateSchoolLevelID);
    }
  }, [stateClass, stateClassName, stateSchoolLevelID]);

  // Redirigir si no hay datos de clase
  useEffect(() => {
    if (!levelClassId || !schoolLevelId) {
      //console.log('No hay datos de clase, redirigiendo...');
      navigate('/class-selection');
      return;
    }
  }, [levelClassId, schoolLevelId, navigate]);

  useEffect(() => {
    const loadAssistances = async () => {
      if (!levelClassId || !schoolLevelId) return;

      setLoading(true);
      const formattedDate = selectedDate.toISOString().split("T")[0];
      await fetchAssistances(
        levelClassId,
        schoolLevelId,
        formattedDate
      );
      await fetchGenders(levelClassId);
      setLoading(false);
    };
    loadAssistances();
  }, [fetchAssistances, fetchGenders, levelClassId, schoolLevelId, selectedDate]);

  // Cerrar menús al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (studentsMenuRef.current && !studentsMenuRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
      if (quantityMenuRef.current && !quantityMenuRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
      if (reportsMenuRef.current && !reportsMenuRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleStatusChange = async (studentId, currentStatus) => {
    if (!levelClassId) return;
    const newStatus = currentStatus === "Presente" ? false : true;
    await updateAssistanceStatus(levelClassId, studentId, newStatus);
  };

  const toggleMenu = (menuName) => {
    setOpenMenu(openMenu === menuName ? null : menuName);
  };

  // --- FUNCIONES PARA FECHAS DE REPORTES ---
  const validateDates = (start, end) => {
    if (!start || !end) return 'Ambas fechas son requeridas';

    const startDate = new Date(start);
    const endDate = new Date(end);
    const today = new Date();

    if (startDate > endDate) return 'La fecha inicial no puede ser mayor que la final';
    if (startDate.getFullYear() !== today.getFullYear() || endDate.getFullYear() !== today.getFullYear()) {
      return 'Las fechas deben ser del año actual';
    }

    return null;
  };

  // --- MODAL Y SELECCIÓN DE REPORTES ---
  const openReportModal = (reportType) => {
    setSelectedReportType(reportType);
    setShowReportModal(true);
    // Resetear fechas y parcial al abrir el modal
    setReportDates({ startDate: '', endDate: '' });
    setSelectedPartial('all'); // Resetear a "Todos los parciales"
  };

  const closeReportModal = () => {
    setShowReportModal(false);
    setSelectedReportType(null);
    setReportDates({ startDate: '', endDate: '' });
    setSelectedPartial('all');
  };

  // --- FUNCIONES PARA GENERAR REPORTES ESPECÍFICOS ---
  const generateReport = async (reportType, format) => {
    if (!levelClassId) {
      alert('No se pudo identificar la clase actual');
      return;
    }

    // Validar fechas para reporte de asistencias
    if (reportType === 'attendance') {
      if (!reportDates.startDate || !reportDates.endDate) {
        alert('Para el reporte de asistencias, debe seleccionar un rango de fechas');
        return;
      }

      const validationError = validateDates(reportDates.startDate, reportDates.endDate);
      if (validationError) {
        alert(validationError);
        return;
      }
    }

    setGeneratingReport(format);
    try {
      let endpoint = '';
      let filename = '';

      // Construir query string para parámetros
      const queryParams = new URLSearchParams();

      // Agregar fechas para reporte de asistencias
      if (reportType === 'attendance' && reportDates.startDate && reportDates.endDate) {
        queryParams.append('startDate', reportDates.startDate);
        queryParams.append('endDate', reportDates.endDate);
      }

      // Agregar parcial seleccionado para reportes de notas
      if ((reportType === 'average-grades' || reportType === 'top-students') && selectedPartial !== 'all') {
        queryParams.append('partial', selectedPartial);
      }

      const queryString = queryParams.toString();
      const urlWithParams = queryString ? `?${queryString}` : '';

      // Rutas actualizadas para coincidir con el backend
      switch (reportType) {
        case 'attendance':
          endpoint = `/api/reports/class/${levelClassId}/report/${format}/attendance${urlWithParams}`;
          filename = `reporte-asistencias-${class_name}`;
          break;
        case 'assignment-grades':
          endpoint = `/api/reports/class/${levelClassId}/report/${format}/assignment-grades`;
          filename = `reporte-notas-asignaciones-${class_name}`;
          break;
        case 'average-grades':
          endpoint = `/api/reports/class/${levelClassId}/report/${format}/average-grades${urlWithParams}`;
          filename = `reporte-notas-promedio-${class_name}`;
          break;
        case 'top-students':
          endpoint = `/api/reports/class/${levelClassId}/report/${format}/top-students${urlWithParams}`;
          filename = `reporte-mejores-estudiantes-${class_name}`;
          break;
        default:
          throw new Error('Tipo de reporte no válido');
      }

      // DEBUG: Mostrar información de la URL
      const fullUrl = `${url}${endpoint}`;
      //console.log('🔗 URL completa del reporte:', fullUrl);
      //console.log('📊 Tipo de reporte:', reportType);
      //console.log('📁 Formato:', format);
      //console.log('🏫 Clase ID:', levelClassId);
      //console.log('📅 Parcial seleccionado:', selectedPartial);

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Accept': format === 'excel'
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            : 'application/pdf',
          'Content-Type': 'application/json'
        },
      });

      console.log('📨 Estado de respuesta:', response.status);
      console.log('📨 Texto del estado:', response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error del servidor:', errorText);
        throw new Error(`Error ${response.status}: ${response.statusText}. Detalles: ${errorText}`);
      }

      // Obtener el blob de la respuesta
      const blob = await response.blob();

      //console.log('📦 Tamaño del blob:', blob.size);
      //console.log('📦 Tipo del blob:', blob.type);

      // Verificar que el blob no esté vacío
      if (blob.size === 0) {
        throw new Error('El archivo recibido está vacío');
      }

      // Crear enlace de descarga
      const urlBlob = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlBlob;

      // Determinar la extensión correcta
      const extension = format === 'excel' ? 'xlsx' : format;

      // Agregar información del parcial al nombre del archivo si aplica
      let partialInfo = '';
      if ((reportType === 'average-grades' || reportType === 'top-students') && selectedPartial !== 'all') {
        partialInfo = `-${selectedPartial}`;
      }

      link.setAttribute('download', `${filename}${partialInfo}-${new Date().toISOString().split('T')[0]}.${extension}`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      // Limpiar el objeto URL después de la descarga
      setTimeout(() => {
        window.URL.revokeObjectURL(urlBlob);
      }, 100);

      //console.log('✅ Reporte descargado exitosamente');
      alert(`Reporte ${getReportTypeName(reportType)} generado exitosamente`);
      closeReportModal();
    } catch (error) {
      console.error(`❌ Error generando reporte ${reportType}:`, error);

      // Mensajes de error más específicos
      if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        alert(`Error de conexión: No se pudo conectar al servidor. Verifica:\n\n1. Que el servidor esté ejecutándose\n2. Que la URL ${url} sea correcta\n3. Tu conexión a internet`);
      } else {
        alert(`Error al generar el reporte ${getReportTypeName(reportType)}: ${error.message}`);
      }
    } finally {
      setGeneratingReport(null);
    }
  };

  const getReportTypeName = (type) => {
    const names = {
      'attendance': 'de Asistencias',
      'assignment-grades': 'de Notas por Asignaciones',
      'average-grades': 'de Notas Promedio',
      'top-students': 'de Mejores Estudiantes'
    };
    return names[type] || 'Desconocido';
  };

  // Función para determinar qué formatos mostrar según el tipo de reporte
  const getAvailableFormats = (reportType) => {
    switch (reportType) {
      case 'attendance':
      case 'assignment-grades':
        return ['excel']; // Solo Excel para estos reportes
      case 'average-grades':
      case 'top-students':
        return ['excel', 'pdf']; // Excel y PDF para estos reportes
      default:
        return ['excel', 'pdf'];
    }
  };

  const filteredAssistances = assistances
    ? assistances.filter(student =>
      student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(student.studentid).includes(searchTerm)
    )
    : [];

  // Formatear texto del botón (muestra "Hoy" si es hoy)
  const formatDisplayDate = (date) => {
    const today = getTodayAtMidnight();
    if (date.getTime() === today.getTime()) return "Hoy";

    const options = { weekday: 'short', day: 'numeric', month: 'short' };
    return date.toLocaleDateString('es-ES', options);
  };

  // Formato para el input type="date"
  const formatInputDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Conteos dinámicos
  const maleCount = genders?.male || 0;
  const femaleCount = genders?.female || 0;
  const totalStudents = genders?.total || (maleCount + femaleCount);

  // Porcentajes
  const malePercentage = totalStudents > 0 ? Math.round((maleCount / totalStudents) * 100) : 0;
  const femalePercentage = totalStudents > 0 ? Math.round((femaleCount / totalStudents) * 100) : 0;

  // Funciones para los menús
  const handleStudentsAction = (action) => {
    console.log(`Acción en Estudiantes: ${action}`);
    setOpenMenu(null);
  };

  const handleQuantityAction = (action) => {
    console.log(`Acción en Cantidad: ${action}`);
    setOpenMenu(null);
  };

  const handleReportsAction = (action) => {
    console.log(`Acción en Reportes: ${action}`);
    setOpenMenu(null);
  };

  // Componente Skeleton para gráficos circulares
  const CircularSkeleton = () => (
    <div className="chart-skeleton">
      <div className="skeleton-circle"></div>
      <div className="skeleton-text"></div>
    </div>
  );

  // Componente Skeleton para tarjetas
  const CardSkeleton = () => (
    <div className="card-skeleton">
      <div className="skeleton-header">
        <div className="skeleton-line small"></div>
        <div className="skeleton-dots"></div>
      </div>
      <div className="skeleton-big-number"></div>
    </div>
  );

  // Componente Skeleton para reportes
  const ReportSkeleton = () => (
    <div className="report-skeleton">
      <div className="skeleton-header">
        <div className="skeleton-line medium"></div>
        <div className="skeleton-dots"></div>
      </div>
      <div className="report-options-skeleton">
        <div className="report-option-skeleton"></div>
        <div className="report-option-skeleton"></div>
        <div className="report-option-skeleton"></div>
        <div className="report-option-skeleton"></div>
      </div>
    </div>
  );

  // Componente Skeleton para tabla
  const TableSkeleton = () => (
    <div className="table-skeleton">
      <div className="skeleton-table-header">
        <div className="skeleton-line large"></div>
        <div className="skeleton-tools">
          <div className="skeleton-button"></div>
          <div className="skeleton-search"></div>
        </div>
      </div>
      <div className="skeleton-table">
        {[...Array(5)].map((_, index) => (
          <div key={index} className="skeleton-row">
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
          </div>
        ))}
      </div>
    </div>
  );

  // Si no hay datos de clase, mostrar loading o redireccionar
  if (!levelClassId || !schoolLevelId) {
    return (
      <div className="dashboard-box">
        <div className="loading-container">
          <p>Cargando datos de la clase...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-box">
      <h2 className="page-title">{class_name}</h2>

      <div className="class-info">
        {/* Estudiantes con gráficos circulares */}
        <div className="info-box students-box">
          <div className="box-header">
            <h3>Estudiantes</h3>
            {!loading && (
              <div className="menu-container" ref={studentsMenuRef}>
                <span
                  className="dots"
                  onClick={() => toggleMenu('students')}
                >
                  •••
                </span>
                {openMenu === 'students' && (
                  <div className="dropdown-menu">
                    <div className="menu-item" onClick={() => handleStudentsAction('export')}>
                      Exportar datos
                    </div>
                    <div className="menu-item" onClick={() => handleStudentsAction('refresh')}>
                      Actualizar
                    </div>
                    <div className="menu-item" onClick={() => handleStudentsAction('settings')}>
                      Configuración
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="gender-info__box">
            {loading ? (
              <>
                <CircularSkeleton />
                <CircularSkeleton />
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>

        {/* Tarjetas de cantidad */}
        <div className="quantity-info__box">
          {loading ? (
            <CardSkeleton />
          ) : (
            <div className="stat-card yellow">
              <div className="card-header">
                <h4>Estudiantes</h4>
                <div className="menu-container" ref={quantityMenuRef}>
                  <span
                    className="dots"
                    onClick={() => toggleMenu('quantity')}
                  >
                    •••
                  </span>
                  {openMenu === 'quantity' && (
                    <div className="dropdown-menu">
                      <div className="menu-item" onClick={() => handleQuantityAction('details')}>
                        Ver detalles
                      </div>
                      <div className="menu-item" onClick={() => handleQuantityAction('refresh')}>
                        Actualizar
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <h2>{totalStudents.toLocaleString()}</h2>
            </div>
          )}
        </div>

        {/* Reportes */}
        <div className="report-box">
          {loading ? (
            <ReportSkeleton />
          ) : (
            <div className="report-card">
              <div className="card-header">
                <h4>Generar reportes académicos</h4>
                <div className="menu-container" ref={reportsMenuRef}>
                  <span
                    className="dots"
                    onClick={() => toggleMenu('reports')}
                  >
                    •••
                  </span>
                  {openMenu === 'reports' && (
                    <div className="dropdown-menu">
                      <div className="menu-item" onClick={() => handleReportsAction('schedule')}>
                        Programar reporte
                      </div>
                      <div className="menu-item" onClick={() => handleReportsAction('history')}>
                        Historial
                      </div>
                      <div className="menu-item" onClick={() => handleReportsAction('settings')}>
                        Configuración
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="report-options-grid">
                <div
                  className="report-option-card"
                  onClick={() => openReportModal('attendance')}
                >
                  <div className="report-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </div>
                  <div className="report-content">
                    <h3>Reporte de Asistencias</h3>
                    <p>Registro completo de asistencia por fechas</p>
                  </div>
                </div>

                <div
                  className="report-option-card"
                  onClick={() => openReportModal('assignment-grades')}
                >
                  <div className="report-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </div>
                  <div className="report-content">
                    <h3>Notas por Asignaciones</h3>
                    <p>Calificaciones por actividad con totales</p>
                  </div>
                </div>

                <div
                  className="report-option-card"
                  onClick={() => openReportModal('average-grades')}
                >
                  <div className="report-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </div>
                  <div className="report-content">
                    <h3>Notas Promedio</h3>
                    <p>Promedios generales por estudiante</p>
                  </div>
                </div>

                <div
                  className="report-option-card"
                  onClick={() => openReportModal('top-students')}
                >
                  <div className="report-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M12 15l-5-5h10l-5 5zm0 0l5 5m-5-5v6" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </div>
                  <div className="report-content">
                    <h3>Mejores Estudiantes</h3>
                    <p>Top estudiantes por rendimiento</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de selección de formato MEJORADO */}
      {showReportModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Generar Reporte - {getReportTypeName(selectedReportType)}</h3>
              <button className="modal-close" onClick={closeReportModal}>×</button>
            </div>
            <div className="modal-body">

              {/* Selector de fechas para reporte de asistencias */}
              {selectedReportType === 'attendance' && (
                <div className="date-selection-section">
                  <p className="date-instruction">Selecciona el rango de fechas para el reporte:</p>
                  <div className="date-inputs">
                    <div className="date-input-group">
                      <label>Fecha inicial:</label>
                      <input
                        type="date"
                        value={reportDates.startDate}
                        onChange={(e) => setReportDates(prev => ({ ...prev, startDate: e.target.value }))}
                        className="date-input"
                      />
                    </div>
                    <div className="date-input-group">
                      <label>Fecha final:</label>
                      <input
                        type="date"
                        value={reportDates.endDate}
                        onChange={(e) => setReportDates(prev => ({ ...prev, endDate: e.target.value }))}
                        className="date-input"
                      />
                    </div>
                  </div>
                  <div className="date-note">
                    <small>※ Se excluirán automáticamente sábados y domingos</small>
                  </div>
                </div>
              )}

              {/* Selector de parcial para reportes de notas */}
              {(selectedReportType === 'average-grades' || selectedReportType === 'top-students') && (
                <div className="partial-selection-section">
                  <p className="partial-instruction">Selecciona el parcial a incluir en el reporte:</p>
                  <div className="partial-selector">
                    <select
                      value={selectedPartial}
                      onChange={(e) => setSelectedPartial(e.target.value)}
                      className="partial-select"
                    >
                      <option value="all">Todos los parciales (Promedio)</option>
                      <option value="I P">Primer Parcial (I P)</option>
                      <option value="II P">Segundo Parcial (II P)</option>
                      <option value="III P">Tercer Parcial (III P)</option>
                      <option value="IV P">Cuarto Parcial (IV P)</option>
                    </select>
                    <div className="partial-tooltip">
                      <div className="partial-tooltip-icon">?</div>
                      <div className="partial-tooltip-text">
                        • "Todos los parciales": Promedio de todos los parciales<br />
                        • "Parcial específico": Suma total de ese parcial
                      </div>
                    </div>
                  </div>
                  <div className="partial-note">
                    <small>
                      {selectedPartial === 'all'
                        ? '※ Se calculará el promedio de todos los parciales disponibles'
                        : '※ Se mostrará la suma total de las notas de este parcial'
                      }
                    </small>
                  </div>
                </div>
              )}

              <p>Selecciona el formato de descarga:</p>
              <div className="format-options">
                {/* Botón Excel - Siempre disponible */}
                <button
                  className={`format-btn ${generatingReport === 'excel' ? 'loading' : ''}`}
                  onClick={() => generateReport(selectedReportType, 'excel')}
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
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="2" />
                        <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" />
                        <path d="M16 13H8" stroke="currentColor" strokeWidth="2" />
                        <path d="M16 17H8" stroke="currentColor" strokeWidth="2" />
                        <path d="M10 9H8" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      Descargar Excel
                    </>
                  )}
                </button>

                {/* Botón PDF - Solo disponible para ciertos reportes */}
                {getAvailableFormats(selectedReportType).includes('pdf') && (
                  <button
                    className={`format-btn ${generatingReport === 'pdf' ? 'loading' : ''}`}
                    onClick={() => generateReport(selectedReportType, 'pdf')}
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
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="2" />
                          <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" />
                          <path d="M16 13H8" stroke="currentColor" strokeWidth="2" />
                          <path d="M16 17H8" stroke="currentColor" strokeWidth="2" />
                          <path d="M10 9H8" stroke="currentColor" strokeWidth="2" />
                        </svg>
                        Descargar PDF
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === TABLA DE ASISTENCIAS === */}
      {/* === TABLA DE ASISTENCIAS RESPONSIVE === */}
      <div className="attendance-section">
        {loading ? (
          <TableSkeleton />
        ) : (
          <>
            <div className="attendance-header">
              <h3>Lista de Asistencias</h3>
              <div className="attendance-tools">
                {/* Selector de fecha */}
                <div className="date-picker-wrapper">
                  <input
                    type="date"
                    value={formatInputDate(selectedDate)}
                    onChange={(e) => {
                      if (e.target.value) {
                        setSelectedDate(new Date(e.target.value));
                      }
                    }}
                    className="date-input-hidden"
                  />
                  <button className="date-btn" onClick={(e) => {
                    const input = e.currentTarget.previousElementSibling;
                    if (input?.showPicker) input.showPicker();
                  }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M14 0H2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2M1 3.857C1 3.384 1.448 3 2 3h12c.552 0 1 .384 1 .857v10.286c0 .473-.448.857-1 .857H2c-.552 0 1-.384 1-.857z" />
                      <path d="M6.5 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m-9 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m-9 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2" />
                    </svg>
                    <span>{formatDisplayDate(selectedDate)}</span>
                    <svg className="dropdown-arrow" width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                      <path d="M0 3l5 4 5-4z" />
                    </svg>
                  </button>
                </div>

                {/* Buscador */}
                <div className="search-wrapper_tb">
                  <input
                    className="search-box_tb"
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                    <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Contenedor con scroll horizontal para tablets */}
            <div className="table-responsive">
              {filteredAssistances.length > 0 ? (
                <table className="attendance-table">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Estudiante</th>
                      <th>Grado</th>
                      <th>Asistencia</th>
                      <th>Última fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssistances.map((student, index) => (
                      <tr key={student.studentid}>
                        <td data-label="No">{String(index + 1).padStart(2, "0")}</td>
                        <td data-label="Estudiante" className="student-name">
                          {student.fullName}
                        </td>
                        <td data-label="Grado">{student.grade}</td>
                        <td data-label="Asistencia">
                          <button
                            onClick={() => handleStatusChange(student.studentid, student.status)}
                            className={`status-button ${student.status === "Presente" ? "status-present" : "status-absent"}`}
                          >
                            {student.status}
                          </button>
                        </td>
                        <td data-label="Última fecha">
                          {student.lastAssistanceDate
                            ? new Date(student.lastAssistanceDate).toLocaleDateString('es-ES')
                            : "Sin registro"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="no-results">
                  <p>No se encontraron estudiantes.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;