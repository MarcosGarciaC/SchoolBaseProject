import React from 'react'
import './Dashboard.css'
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

const Dashboard = () => {
  const malePercentage = 53;
  const femalePercentage = 47;
  const maleCount = 3178;
  const femaleCount = 2731;
  const totalStudents = 5909;
  const totalTeachers = 60;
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
      
    </div>
  )
}

export default Dashboard
