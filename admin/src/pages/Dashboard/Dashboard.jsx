import React, { useContext, useEffect } from 'react'
import './Dashboard.css'
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { SchoolContext } from '../../context/SchoolContext';

const Dashboard = () => {

  const {
    genders, fetchGenders,
    teachersGenders, fetchTeachersGenders
  } = useContext(SchoolContext);

  useEffect(() => {
    fetchGenders();
    fetchTeachersGenders();
  }, [fetchGenders]);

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

        <div className="report-box">
          <div className="report-card">
            <div className="card-header">
              <h4>Generar Reportes Generales</h4>
              <span className="dots">•••</span>
            </div>
            <div className='report-options'>
              <div className="report-option__card">
                <h2 className='Report'>Reporte en Excel</h2>
              </div>
              <div className="report-option__card">
                <h2 className='Report'>Reporte en PDF</h2>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="attendance-section">
        <div className="attendance-header">
          <h3>Lista de notas por parcial</h3>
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
        <table className='grades-table'>
          <thead>
            <tr>
              <th>No</th>
              <th>Estudiantes</th>
              <th>Codigo de estudiante</th>
              <th>Grado</th>
              <th>Promedio</th>
              <th>Parcial</th>
              <th>Matricula</th>
              <th>Accion</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>01</td>
              <td>Mateo Moises</td>
              <td>MAGC-231205-20005</td>
              <td>7mo</td>
              <td>100%</td>
              <td>I P</td>
              <td>2025</td>
              <td>Actions</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Dashboard
