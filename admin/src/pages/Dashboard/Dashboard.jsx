import React, { useContext, useEffect, useState, useMemo } from 'react'
import './Dashboard.css'
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { SchoolContext } from '../../context/SchoolContext';

const Dashboard = () => {

  const {
    genders, fetchGenders,
    teachersGenders, fetchTeachersGenders
  } = useContext(SchoolContext);

  const { studentsGradesReport, fetchStudentsGradesReport } = useContext(SchoolContext);

  const [schoolLevelId, setSchoolLevelId] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [studentFilter, setStudentFilter] = useState('');

  useEffect(() => {
    fetchGenders();
    fetchTeachersGenders();
  }, [fetchGenders]);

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
  const filteredStudents = useMemo(() => {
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
  return (
    <div className='dashboard-box'>
      <div className="class-info">
        <div className="report-controls">
          <div className="report-load">
            <label>School Level ID (aula):</label>
            <input type="number" value={schoolLevelId} onChange={e => setSchoolLevelId(e.target.value)} placeholder="Ej. 3" />
            <button onClick={loadReport}>Cargar Boletín</button>
          </div>

          <div className="report-filters">
            <label>Filtrar por clase:</label>
            <select value={classFilter} onChange={e => setClassFilter(e.target.value)}>
              <option value="">-- Todas --</option>
              {availableClasses.map(cn => (
                <option key={cn} value={cn}>{cn}</option>
              ))}
            </select>

            <label>Buscar estudiante:</label>
            <input type="text" value={studentFilter} onChange={e => setStudentFilter(e.target.value)} placeholder="Nombre o apellido" />
          </div>
        </div>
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
              <th style={{width: '40px'}}>No</th>
              <th>Estudiante</th>
              <th style={{width: '120px'}}>Student ID</th>
              <th style={{width: '120px'}}>Tuition ID</th>
              <th>Materia</th>
              <th style={{width: '80px'}}>I P</th>
              <th style={{width: '80px'}}>II P</th>
              <th style={{width: '80px'}}>III P</th>
              <th style={{width: '80px'}}>IV P</th>
              <th style={{width: '120px'}}>Promedio Anual</th>
            </tr>
          </thead>
          <tbody>
            {(!filteredStudents || filteredStudents.length === 0) ? (
              <tr>
                <td colSpan={10} style={{textAlign: 'center', padding: '20px'}}>No hay datos. Carga un `School Level ID` y presiona "Cargar Boletín".</td>
              </tr>
            ) : (
              filteredStudents.map((s, idx) => {
                const student = s.student || {};
                const fullName = `${student.first_name || ''} ${student.middle_name || ''} ${student.last_name || ''} ${student.second_last_name || ''}`.trim();
                const subjects = s.report ? Object.entries(s.report) : [];

                return (
                  // React requires a single root; we'll render a fragment with a header row and subject rows
                  <React.Fragment key={s.student_tuitionid || student.studentid || idx}>
                    <tr className="student-row">
                      <td>{String(idx + 1).padStart(2, '0')}</td>
                      <td><strong>{fullName}</strong></td>
                      <td>{student.studentid || '-'}</td>
                      <td>{s.student_tuitionid || '-'}</td>
                      <td colSpan={6}></td>
                      <td></td>
                    </tr>

                    {subjects.length === 0 ? (
                      <tr>
                        <td></td>
                        <td colSpan={9} style={{paddingLeft: '30px'}}>No hay materias registradas para este alumno.</td>
                      </tr>
                    ) : (
                      subjects.map(([subjectName, data], sidx) => (
                        <tr className="subject-row" key={subjectName + sidx}>
                          <td></td>
                          <td style={{paddingLeft: '30px'}}>{subjectName}</td>
                          <td></td>
                          <td></td>
                          <td>{/* empty cell to align with Materia column above */}</td>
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
