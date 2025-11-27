import React, { useContext, useEffect, useState } from "react";
import { SchoolContext } from '../../context/SchoolContext.jsx';
import './StudentsPage.css'

const StudentsPage = () => {
  const { students, fetchStudentsByClass } = useContext(SchoolContext);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const levelClassId = localStorage.getItem('selectedClass');

  useEffect(() => {
    const loadStudents = async () => {
      setLoading(true);
      await fetchStudentsByClass(levelClassId);
      setLoading(false);
    };
    loadStudents();
  }, [fetchStudentsByClass, levelClassId]);

  // Skeleton para tabla
  const TableSkeleton = () => (
    <div className="table-skeleton">
      <div className="skeleton-table-header">
        <div className="skeleton-line large"></div>
        <div className="skeleton-tools">
          <div className="skeleton-search"></div>
        </div>
      </div>
      <div className="skeleton-table">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="skeleton-row">
            <div className="skeleton-cell small"></div>
            <div className="skeleton-cell medium"></div>
            <div className="skeleton-cell small"></div>
            <div className="skeleton-cell small"></div>
            <div className="skeleton-cell small"></div>
            <div className="skeleton-cell medium"></div>
            <div className="skeleton-cell medium"></div>
            <div className="skeleton-cell medium"></div>
            <div className="skeleton-cell small"></div>
            <div className="skeleton-cell medium"></div>
          </div>
        ))}
      </div>
    </div>
  );

  // 🔍 Filtrar estudiantes solo por NOMBRE
  const filteredStudents =
    students?.students?.filter((s) =>
      s.full_name.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  return (
    <div className='student-table__box'>
      <h2 className="page-title__students">Estudiantes</h2>

      <div className="attendance-section">
        {loading ? (
          <TableSkeleton />
        ) : (
          <>
            <div className="attendance-header">
              <h3>Lista de Estudiantes</h3>

              <div className="attendance-tools">

                {/* 🔍 BUSCADOR SOLO POR NOMBRE */}
                <div className="search-wrapper_tb">
                  <input
                    className="search-box_tb"
                    placeholder="Buscar por nombre"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                    <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                  </svg>
                </div>

              </div>
            </div>

            {filteredStudents.length > 0 ? (
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Estudiante</th>
                    <th>Grado</th>
                    <th>Nivel</th>
                    <th>Género</th>
                    <th>Fecha de Nacimiento</th>
                    <th>Teléfono</th>
                    <th>Enfermedades</th>
                    <th>Código MINED</th>
                    <th>Fecha de Matrícula</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => (
                    <tr key={student.studentid}>
                      <td>{String(index + 1).padStart(2, "0")}</td>
                      <td>{student.full_name}</td>
                      <td>{students.class.grade}</td>
                      <td>{students.class.level}</td>
                      <td>{student.gender}</td>
                      <td>
                        {student.birth_date
                          ? new Date(student.birth_date).toLocaleDateString('es-ES')
                          : "Sin registro"}
                      </td>
                      <td>{student.phone_number || "Sin registro"}</td>
                      <td>{student.illnesses || "Ninguna"}</td>
                      <td>{student.code_MINED || "Sin registro"}</td>
                      <td>
                        {student.tuition_date
                          ? new Date(student.tuition_date).toLocaleDateString('es-ES')
                          : "Sin registro"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No hay estudiantes que coincidan con la búsqueda.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default StudentsPage;
