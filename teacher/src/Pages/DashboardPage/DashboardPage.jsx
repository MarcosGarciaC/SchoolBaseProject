import React, { useContext, useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./DashboardPage.css";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { SchoolContext } from '../../context/SchoolContext.jsx';

const DashboardPage = () => {
  const { assistances, fetchAssistances, updateAssistanceStatus, genders, fetchGenders } = useContext(SchoolContext);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [openMenu, setOpenMenu] = useState(null);
  
  // Obtener datos de la navegación y para redirección
  const location = useLocation();
  const navigate = useNavigate();

  const studentsMenuRef = useRef(null);
  const quantityMenuRef = useRef(null);
  const reportsMenuRef = useRef(null);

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
      console.log('No hay datos de clase, redirigiendo...');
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
                <h4>Generar reportes de asistencias</h4>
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
              <div className="report-options">
                <div className="report-option__card">
                  <h2 className="Report">Reporte en Excel</h2>
                </div>
                <div className="report-option__card">
                  <h2 className="Report">Reporte en PDF</h2>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* === TABLA DE ASISTENCIAS === */}
      <div className="attendance-section">
        {loading ? (
          <TableSkeleton />
        ) : (
          <>
            <div className="attendance-header">
              <h3>Lista de Asistencias</h3>
              <div className="attendance-tools">

                {/* SELECTOR DE FECHA FUNCIONAL */}
                <div className="date-picker-wrapper">
                  <input
                    type="date"
                    value={formatInputDate(selectedDate)}
                    onChange={(e) => setSelectedDate(new Date(e.target.value))}
                    className="date-input-hidden"
                  />
                  <button
                    className="date-btn"
                    onClick={(e) => {
                      const input = e.currentTarget.previousElementSibling;
                      if (input.showPicker) {
                        input.showPicker();
                      } else {
                        input.focus();
                        input.click();
                      }
                    }}
                  >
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
                    placeholder="Buscar por nombre o ID"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                    <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Tabla */}
            {filteredAssistances.length > 0 ? (
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Estudiante</th>
                    <th>Grado</th>
                    <th>Asistencia</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssistances.map((student, index) => (
                    <tr key={student.studentid}>
                      <td>{String(index + 1).padStart(2, "0")}</td>
                      <td>{student.fullName}</td>
                      <td>{student.grade}</td>
                      <td>
                        <button
                          onClick={() => handleStatusChange(student.studentid, student.status)}
                          className={`status-button ${student.status === "Presente" ? "status-present" : "status-absent"}`}
                        >
                          {student.status}
                        </button>
                      </td>
                      <td>
                        {student.lastAssistanceDate
                          ? new Date(student.lastAssistanceDate).toLocaleDateString('es-ES')
                          : "Sin registro"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No se encontraron resultados.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;