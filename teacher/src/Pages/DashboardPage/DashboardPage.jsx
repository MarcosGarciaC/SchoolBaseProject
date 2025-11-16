import React, { useContext, useEffect, useState } from "react";
import "./DashboardPage.css";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { SchoolContext } from '../../context/SchoolContext.jsx';

const DashboardPage = () => {
  const { selectedSubject, assistances, fetchAssistances, updateAssistanceStatus } = useContext(SchoolContext);
  const [loading, setLoading] = useState(true);

  const malePercentage = 53;
  const femalePercentage = 47;
  const maleCount = 3178;
  const femaleCount = 2731;
  const totalStudents = 5909;
  const totalTeachers = 60;

  const levelClassId = selectedSubject ? selectedSubject.id : 1;

  useEffect(() => {
    const loadAssistances = async () => {
      if (!selectedSubject) return;
      
      setLoading(true);
      await fetchAssistances(levelClassId);
      setLoading(false);
    };
    loadAssistances();
  }, [fetchAssistances, levelClassId, selectedSubject]);

  const handleStatusChange = async (studentId, currentStatus) => {
    const newStatus = currentStatus === "Presente" ? false : true;
    await updateAssistanceStatus(levelClassId, studentId, newStatus);
  };

  if (!selectedSubject) {
    return (
      <div className="dashboard-box">
        <div className="no-subject-selected">
          <h2>Selecciona una asignatura para ver el dashboard</h2>
          <p>Por favor, elige una asignatura de la lista para comenzar.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-box">
      <h2 className="page-title">{selectedSubject.name} - {selectedSubject.grade}</h2>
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
        </div>
      </div>

      {/* === TABLA DE ASISTENCIAS === */}
      <div className="attendance-section">
        <div className="attendance-header">
          <h3>Lista de Asistencias</h3>
          <div className="attendance-tools">
            <button className="date-btn">
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                <path d="M14 0H2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2M1 3.857C1 3.384 1.448 3 2 3h12c.552 0 1 .384 1 .857v10.286c0 .473-.448.857-1 .857H2c-.552 0 1-.384 1-.857z" />
                <path d="M6.5 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m-9 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m-9 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2" />
              </svg>{" "}
              <span>Today</span>
            </button>
            <div className="search-wrapper_tb">
              <input className="search-box_tb" placeholder="Buscar por nombre o ID" />
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </div>
          </div>
        </div>

        {loading ? (
          <p>Cargando asistencias...</p>
        ) : assistances && assistances.length > 0 ? (
          <table className="attendance-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Estudiante</th>
                <th>Grado</th>
                <th>Nivel</th>
                <th>Clase</th>
                <th>Asistencia</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {assistances.map((student, index) => (
                <tr key={student.studentid}>
                  <td>{String(index + 1).padStart(2, "0")}</td>
                  <td>{student.fullName}</td>
                  <td>{student.grade}</td>
                  <td>{student.level}</td>
                  <td>{student.className}</td>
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
          <p>No hay estudiantes matriculados en esta clase.</p>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;