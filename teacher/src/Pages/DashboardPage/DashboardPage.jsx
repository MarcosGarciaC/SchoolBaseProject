import React from 'react'
import './DashboardPage.css'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'

const DashboardPage = () => {
  const malePercentage = 53
  const femalePercentage = 47
  const maleCount = 3178
  const femaleCount = 2731
  const totalStudents = 5909
  const totalTeachers = 60

  const attendanceList = [
    {
      id: 1,
      name: 'Sophia Wilson',
      code: '522bcs009',
      grade: '12 - A',
      class: 'Ciencias Naturales',
      attendance: 'Presente',
      parcial: 'I P',
      avatar: 'https://i.pravatar.cc/40?img=1'
    },
    {
      id: 2,
      name: 'Sophia Wilson',
      code: '522bcs009',
      grade: '12 - A',
      class: 'Ciencias Naturales',
      attendance: 'Presente',
      parcial: 'I P',
      avatar: 'https://i.pravatar.cc/40?img=1'
    },
    {
      id: 3,
      name: 'Sophia Wilson',
      code: '522bcs009',
      grade: '12 - A',
      class: 'Ciencias Naturales',
      attendance: 'Presente',
      parcial: 'I P',
      avatar: 'https://i.pravatar.cc/40?img=1'
    },
    {
      id: 4,
      name: 'Sophia Wilson',
      code: '522bcs009',
      grade: '12 - A',
      class: 'Ciencias Naturales',
      attendance: 'Presente',
      parcial: 'I P',
      avatar: 'https://i.pravatar.cc/40?img=1'
    }
  ]

  return (
    <div className='dashboard-box'>
      <h2 className="page-title">Ciencias Naturales - Séptimo Grado</h2>

      {/* === SECCIÓN DE ESTADÍSTICAS === */}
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
                    textColor: '#333',
                    pathColor: '#B9B3FF',
                    trailColor: '#EAE8FF',
                    textSize: '24px',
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
                    textColor: '#333',
                    pathColor: '#FFE083',
                    trailColor: '#FFF8D6',
                    textSize: '24px',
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
            <h2>{totalTeachers}</h2>
          </div>
        </div>
      </div>

      {/* === TABLA DE ASISTENCIAS === */}
      <div className="attendance-section">
        <div className="attendance-header">
          <h3>Lista de Asistencias</h3>
          <div className="attendance-tools">
            <button className="date-btn">
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" class="bi bi-calendar3" viewBox="0 0 16 16">
                <path d="M14 0H2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2M1 3.857C1 3.384 1.448 3 2 3h12c.552 0 1 .384 1 .857v10.286c0 .473-.448.857-1 .857H2c-.552 0-1-.384-1-.857z" />
                <path d="M6.5 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m-9 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m-9 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2" />
              </svg> <span>Today</span>
            </button>
            <div className="search-wrapper_tb">
              <input className="search-box_tb" placeholder="Buscar por nombre o ID" />
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" className="bi bi-search" viewBox="0 0 16 16">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </div>
          </div>
        </div>

        <table className="attendance-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Estudiante</th>
              <th>Código de estudiante</th>
              <th>Grado</th>
              <th>Clase</th>
              <th>Asistencia</th>
              <th>Parcial</th>
            </tr>
          </thead>
          <tbody>
            {attendanceList.map((student, index) => (
              <tr key={student.id}>
                <td>{String(index + 1).padStart(2, '0')}</td>
                <td className="student-cell">
                  <img src={student.avatar} alt={student.name} className="avatar" />
                  {student.name}
                </td>
                <td>{student.code}</td>
                <td>{student.grade}</td>
                <td>{student.class}</td>
                <td>{student.attendance}</td>
                <td>{student.parcial}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default DashboardPage