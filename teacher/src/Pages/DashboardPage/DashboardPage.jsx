// DashboardPage.jsx
import React, { useContext, useEffect, useState } from "react";
import "./DashboardPage.css";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { SchoolContext } from '../../context/SchoolContext.jsx';

const DashboardPage = () => {
  const { assistances, fetchAssistances, updateAssistanceStatus } = useContext(SchoolContext);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // === FECHA CORREGIDA: siempre hoy a medianoche en la zona horaria del usuario ===
  const getTodayAtMidnight = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  };

  const [selectedDate, setSelectedDate] = useState(getTodayAtMidnight());

  const malePercentage = 53;
  const femalePercentage = 47;
  const maleCount = 3178;
  const femaleCount = 2731;
  const totalStudents = 5909;
  const totalTeachers = 60;

  const levelClassId = 1; // Cambia según la clase que quieras mostrar

  // Recargar asistencias cuando cambie la fecha
  useEffect(() => {
    const loadAssistances = async () => {
      setLoading(true);
      await fetchAssistances(levelClassId); // ← Cuando tu backend lo soporte: (levelClassId, selectedDate)
      setLoading(false);
    };
    loadAssistances();
  }, [fetchAssistances, levelClassId, selectedDate]);

  const handleStatusChange = async (studentId, currentStatus) => {
    const newStatus = currentStatus === "Presente" ? false : true;
    await updateAssistanceStatus(levelClassId, studentId, newStatus);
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

  return (
    <div className="dashboard-box">
      <h2 className="page-title">Ciencias Naturales - Séptimo Grado</h2>

      <div className="class-info">
        {/* Estudiantes con gráficos circulares */}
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

        {/* Tarjetas de cantidad */}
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
            <h2>{totalTeachers}</h2>
          </div>
        </div>

        {/* Reportes */}
        <div className="report-box">
          <div className="report-card">
            <div className="card-header">
              <h4>Generar reportes de asistencias</h4>
              <span className="dots">•••</span>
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
        </div>
      </div>

      {/* === TABLA DE ASISTENCIAS === */}
      <div className="attendance-section">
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

        {/* Tabla o loading */}
        {loading ? (
          <p>Cargando asistencias...</p>
        ) : filteredAssistances.length > 0 ? (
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
      </div>
    </div>
  );
};

export default DashboardPage;