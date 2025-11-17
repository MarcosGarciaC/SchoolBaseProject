import React, { useContext, useEffect, useState } from 'react';
import './GradesPage.css';
import { SchoolContext } from '../../context/SchoolContext';

const GradesPage = ({ classId, selectedAssignmentId }) => {
  const { studentGrades, fetchStudentGrades, upsertStudentGrade, deleteGrade, assignments } = useContext(SchoolContext);  // Add 'assignments'

  const [editingGrade, setEditingGrade] = useState(null); // { type: 'edit'|'add', studentTuitionId, gradeid? }
  const [formData, setFormData] = useState({ grade_max: '', grade: '', feedback: '' });

  // Cargar notas cuando cambie el assignmentId seleccionado
  useEffect(() => {
    if (classId && selectedAssignmentId) {
      fetchStudentGrades(classId, selectedAssignmentId);
    }
  }, [fetchStudentGrades, classId, selectedAssignmentId]);

  // Para depuración: Loguea los datos recibidos
  useEffect(() => {
    console.log('Datos de studentGrades:', studentGrades);
  }, [studentGrades]);

  const getAssignment = () => assignments.find(asg => asg.assignmentid === selectedAssignmentId);

  const startEdit = (tuitionId, grade) => {
    setEditingGrade({ type: 'edit', studentTuitionId: tuitionId, gradeid: grade.gradeid });
    setFormData({
      grade_max: grade.grade_max || '',
      grade: grade.grade || '',
      feedback: grade.feedback || ''
    });
  };

  const startAdd = (tuitionId) => {
    const assignment = getAssignment();
    setEditingGrade({ type: 'add', studentTuitionId: tuitionId });
    setFormData({ 
      grade_max: assignment?.max_score || '',  // Prefill from assignment
      grade: '', 
      feedback: '' 
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const gradeData = { ...formData };
    if (editingGrade.type === 'edit') {
      gradeData.gradeid = editingGrade.gradeid;
    }
    await upsertStudentGrade(classId, selectedAssignmentId, editingGrade.studentTuitionId, gradeData);
    setEditingGrade(null);
    fetchStudentGrades(classId, selectedAssignmentId);
  };

  const handleCancel = () => {
    setEditingGrade(null);
  };

  const handleDelete = async (gradeId) => {
    if (window.confirm('¿Estás seguro de eliminar esta nota?')) {
      await deleteGrade(gradeId, classId);
      fetchStudentGrades(classId, selectedAssignmentId);
    }
  };

  if (!selectedAssignmentId) {
    return (
      <div className='grades-section'>
        <p>Selecciona una asignación para ver las notas.</p>
      </div>
    );
  }

  return (
    <div className='grades-section'>
      <table className="assignments-table">
        <thead>
          <tr>
            <th>No</th>
            <th>Estudiante</th>
            <th>Nota Máxima</th>
            <th>Nota Percibida</th>
            <th>Observaciones</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {studentGrades.length === 0 ? (
            <tr>
              <td colSpan="6">No hay notas disponibles</td>
            </tr>
          ) : (
            studentGrades.flatMap((item, studentIndex) => {
              const fullName = `${item.student.first_name || ''} ${item.student.middle_name || ''} ${item.student.last_name || ''} ${item.student.second_last_name || ''}`.trim();
              const isAddingForThisStudent = editingGrade?.type === 'add' && editingGrade.studentTuitionId === item.student_tuitionid;

              // Si no hay notas, mostrar fila con opción para agregar o campos de edición si en modo add
              if (item.grades.length === 0) {
                if (isAddingForThisStudent) {
                  return (
                    <tr key={`add-${item.student.studentid}`} className="new-row">
                      <td>{studentIndex + 1}</td>
                      <td>{fullName}</td>
                      <td>
                        <input
                          type="number"
                          name="grade_max"
                          value={formData.grade_max}
                          onChange={handleInputChange}
                          required
                          className="input-cell"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          name="grade"
                          value={formData.grade}
                          onChange={handleInputChange}
                          required
                          className="input-cell"
                        />
                      </td>
                      <td>
                        <textarea
                          name="feedback"
                          value={formData.feedback}
                          onChange={handleInputChange}
                          className="input-cell"
                        />
                      </td>
                      <td className='actions'>
                        <button onClick={handleSave}>Guardar</button>
                        <button onClick={handleCancel}>Cancelar</button>
                      </td>
                    </tr>
                  );
                } else {
                  return (
                    <tr key={item.student.studentid}>
                      <td>{studentIndex + 1}</td>
                      <td>{fullName}</td>
                      <td colSpan="3">No hay notas registradas</td>
                      <td className='actions'>
                        <button className="add-btn" onClick={() => startAdd(item.student_tuitionid)}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            fill="currentColor"
                            className="bi bi-plus-square"
                            viewBox="0 0 16 16"
                          >
                            <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z"/>
                            <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                }
              }

              // Iterar sobre todas las notas del estudiante
              return item.grades.map((currentGrade, gradeIndex) => {
                const isEditingThis = editingGrade?.type === 'edit' && editingGrade.gradeid === currentGrade.gradeid;

                return (
                  <tr key={`${item.student.studentid}-${currentGrade.gradeid || gradeIndex}`} className={isEditingThis ? 'new-row' : ''}>
                    <td>{studentIndex + 1}{gradeIndex > 0 ? `.${gradeIndex + 1}` : ''}</td>
                    <td>{fullName}</td>
                    <td>
                      {isEditingThis ? (
                        <input
                          type="number"
                          name="grade_max"
                          value={formData.grade_max}
                          onChange={handleInputChange}
                          required
                          className="input-cell"
                        />
                      ) : (
                        currentGrade.grade_max ? `${currentGrade.grade_max} pts` : 'N/A'
                      )}
                    </td>
                    <td>
                      {isEditingThis ? (
                        <input
                          type="number"
                          name="grade"
                          value={formData.grade}
                          onChange={handleInputChange}
                          required
                          className="input-cell"
                        />
                      ) : (
                        currentGrade.grade ? `${currentGrade.grade} pts` : 'N/A'
                      )}
                    </td>
                    <td>
                      {isEditingThis ? (
                        <textarea
                          name="feedback"
                          value={formData.feedback}
                          onChange={handleInputChange}
                          className="input-cell"
                        />
                      ) : (
                        currentGrade.feedback || 'Ninguna'
                      )}
                    </td>
                    <td className='actions'>
                      {isEditingThis ? (
                        <>
                          <button onClick={handleSave}>Guardar</button>
                          <button onClick={handleCancel}>Cancelar</button>
                        </>
                      ) : (
                        <>
                          <button className="edit-btn" onClick={() => startEdit(item.student_tuitionid, currentGrade)}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              fill="currentColor"
                              className="bi bi-pencil-square"
                              viewBox="0 0 16 16"
                            >
                              <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                              <path
                                fillRule="evenodd"
                                d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"
                              />
                            </svg>
                          </button>
                          <button className="delete-btn" onClick={() => handleDelete(currentGrade.gradeid)}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              fill="currentColor"
                              className="bi bi-trash-fill"
                              viewBox="0 0 16 16"
                            >
                              <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                            </svg>
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              });
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default GradesPage;