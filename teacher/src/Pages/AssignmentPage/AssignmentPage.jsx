import React, { useContext, useEffect, useState, useRef } from 'react';
import './AssignmentPage.css';
import { SchoolContext } from '../../context/SchoolContext';
import GradesPage from '../../components/Grades/GradesPage';

const AssignmentPage = () => {
  const { assignments, fetchAssignments, addAssignment, updateAssignment, deleteAssignment } = useContext(SchoolContext);
  const [localAssignments, setLocalAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const levelClassId = localStorage.getItem('selectedClass');
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const loadAssignments = async () => {
      setLoading(true);
      await fetchAssignments(levelClassId);
      setLoading(false);
    };
    loadAssignments();
  }, [fetchAssignments, levelClassId]);

  useEffect(() => {
    setLocalAssignments(assignments.map(asg => ({ ...asg, isEditing: false, isNew: false })));
  }, [assignments]);

  const handleAddRow = () => {
    const newId = localAssignments.length + 1;
    const newRow = {
      assignmentid: -newId, // ID negativo para identificar nuevos registros
      title: '',
      description: '',
      due_date: '',
      max_score: '',
      semester_cut: '',
      isNew: true,
      isEditing: true,
    };
    setLocalAssignments([...localAssignments, newRow]);
  };

  const handleChange = (index, field, value) => {
    const updatedAssignments = [...localAssignments];
    updatedAssignments[index][field] = value;
    setLocalAssignments(updatedAssignments);
  };

  const handleEditRow = (index) => {
    const updated = [...localAssignments];
    updated[index].isEditing = true;
    updated[index].original = { ...updated[index] };
    setLocalAssignments(updated);
  };

  const handleCancelRow = (index) => {
    const updated = [...localAssignments];
    if (updated[index].isNew) {
      updated.splice(index, 1);
    } else {
      updated[index] = { ...updated[index].original };
      delete updated[index].original;
      updated[index].isEditing = false;
    }
    setLocalAssignments(updated);
  };

  const handleSaveRow = async (index) => {
    const asg = localAssignments[index];
    const data = {
      title: asg.title,
      description: asg.description,
      due_date: asg.due_date,
      max_score: asg.max_score ? Number(asg.max_score) : null,
      semester_cut: asg.semester_cut,
      level_classesid: levelClassId,
    };

    try {
      if (asg.isNew) {
        await addAssignment(data, levelClassId);
      } else {
        await updateAssignment(asg.assignmentid, data, levelClassId);
      }
      await fetchAssignments(levelClassId);
    } catch (error) {
      console.error('Error saving assignment:', error);
    }
  };

  const handleDeleteRow = async (index) => {
    const asg = localAssignments[index];
    if (asg.isNew) {
      const updated = [...localAssignments];
      updated.splice(index, 1);
      setLocalAssignments(updated);
    } else {
      await deleteAssignment(asg.assignmentid, levelClassId);
    }
  };

  const handleCheckboxChange = (assignmentId, checked) => {
    if (checked) {
      setSelectedAssignmentId(assignmentId);
    } else if (selectedAssignmentId === assignmentId) {
      setSelectedAssignmentId(null);
    }
  };
  const filteredAssignments = localAssignments.filter(asg =>
  asg.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Componente Skeleton para la tabla
  const TableSkeleton = () => (
    <div className="table-skeleton">
      <div className="skeleton-table-header">
        <div className="skeleton-line large"></div>
        <div className="skeleton-tools">
          <div className="skeleton-search"></div>
          <div className="skeleton-button"></div>
        </div>
      </div>
      <div className="skeleton-table">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="skeleton-row">
            <div className="skeleton-cell small"></div>
            <div className="skeleton-cell small"></div>
            <div className="skeleton-cell medium"></div>
            <div className="skeleton-cell medium"></div>
            <div className="skeleton-cell medium"></div>
            <div className="skeleton-cell small"></div>
            <div className="skeleton-cell small"></div>
            <div className="skeleton-cell medium"></div>
            <div className="skeleton-cell actions"></div>
          </div>
        ))}
      </div>
    </div>
  );

  const reportsMenuRef = useRef(null);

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
  

  return (
    <div className="assignments-box">
      <h2 className="assignments-title">Asignaciones</h2>
      <div className="assignments">

        <div className="assignments-section">
          {loading ? (
            <TableSkeleton />
          ) : (
            <>
              <div className="assignments-header">
                <h3>Lista de Asignaciones</h3>
                <div className="assignments-tools">
                    {/* caja que busca asiganciones */}
                   <div className="search-wrapper_asg">
                    <input
                    className="search-box_asg"
                    placeholder="Buscar por nombre"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="13"
                      height="13"
                      fill="gray"
                      className="bi bi-search"
                      viewBox="0 0 16 16"
                    >
                      <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                    </svg>
                  </div>

                  <button className="add-btn" onClick={handleAddRow}>
                    <span className="add-icon">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        fill="currentColor"
                        className="bi bi-plus-lg"
                        viewBox="0 0 16 16"
                      >
                        <path fillRule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2" />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>

              {localAssignments.length > 0 ? (
                <table className="assignments-table">
                  <thead>
                    <tr>
                      <th>Seleccionar</th>
                      <th>No</th>
                      <th>Asignación</th>
                      <th>Clase</th>
                      <th>Tipo</th>
                      <th>Nota Máxima</th>
                      <th>Parcial</th>
                      <th>Fecha Entrega</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssignments.map((asg, index) => (
                      <tr
                        key={asg.assignmentid}
                        className={`${asg.isNew ? 'new-row' : ''} ${asg.assignmentid === selectedAssignmentId ? 'selected-row' : ''}`}
                      >
                        <td>
                          {!asg.isNew && !asg.isEditing ? (
                            <input className='checkbox-id'
                              type="checkbox"
                              checked={asg.assignmentid === selectedAssignmentId}
                              onChange={(e) => handleCheckboxChange(asg.assignmentid, e.target.checked)}
                            />
                          ) : null}
                        </td>
                        <td>{String(index + 1).padStart(2, '0')}</td>
                        <td>
                          {asg.isEditing || asg.isNew ? (
                            <input
                              type="text"
                              className="input-cell"
                              placeholder="Nombre asignación"
                              value={asg.title}
                              onChange={(e) => handleChange(index, 'title', e.target.value)}
                            />
                          ) : (
                            asg.title
                          )}
                        </td>
                        <td>{asg.level_classes?.class_name}</td>
                        <td>
                          {asg.isEditing || asg.isNew ? (
                            <input
                              type="text"
                              className="input-cell"
                              placeholder="Descripción"
                              value={asg.description}
                              onChange={(e) => handleChange(index, 'description', e.target.value)}
                            />
                          ) : (
                            asg.description || 'N/A'
                          )}
                        </td>
                        <td>
                          {asg.isEditing || asg.isNew ? (
                            <input
                              type="number"
                              className="input-cell"
                              placeholder="Nota Máxima"
                              value={asg.max_score}
                              onChange={(e) => handleChange(index, 'max_score', e.target.value)}
                            />
                          ) : (
                            asg.max_score || 'N/A'
                          )}
                        </td>
                        <td>
                          {asg.isEditing || asg.isNew ? (
                            <input
                              type="text"
                              className="input-cell"
                              placeholder="Parcial"
                              value={asg.semester_cut}
                              onChange={(e) => handleChange(index, 'semester_cut', e.target.value)}
                            />
                          ) : (
                            asg.semester_cut || 'N/A'
                          )}
                        </td>
                        <td>
                          {asg.isEditing || asg.isNew ? (
                            <input
                              type="date"
                              className="input-cell"
                              value={asg.due_date}
                              onChange={(e) => handleChange(index, 'due_date', e.target.value)}
                            />
                          ) : (
                            asg.due_date || 'N/A'
                          )}
                        </td>
                        <td className="actions">
                          {asg.isEditing || asg.isNew ? (
                            <>
                              <button className="save-btn" onClick={() => handleSaveRow(index)}>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20"
                                  height="20"
                                  fill="currentColor"
                                  className="bi bi-check-lg"
                                  viewBox="0 0 16 16"
                                >
                                  <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425a.247.247 0 0 1 .02-.022z" />
                                </svg>
                              </button>
                              <button className="cancel-btn" onClick={() => handleCancelRow(index)}>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20"
                                  height="20"
                                  fill="currentColor"
                                  className="bi bi-x-lg"
                                  viewBox="0 0 16 16"
                                >
                                  <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z" />
                                </svg>
                              </button>
                            </>
                          ) : (
                            <>
                              <button className="edit-btn" onClick={() => handleEditRow(index)}>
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
                              <button className="delete-btn" onClick={() => handleDeleteRow(index)}>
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
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No hay asignaciones registradas para esta clase.</p>
              )}
            </>
          )}
        </div>

         <div className="report-boxa">
          {loading ? (
            <ReportSkeleton />
          ) : (
            <div className="report-carda">
              <div className="card-headera">
                <h4>Generar reportes de notas</h4>
              </div>
              <div className="report-optionsa">
                <div className="report-option__carda">
                  <h2 className="Reporta">Reporte en Excel</h2>
                </div>
                <div className="report-option__carda">
                  <h2 className="Reporta">Reporte en PDF</h2>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>


      <div className="grades-box">
        <GradesPage classId={levelClassId} selectedAssignmentId={selectedAssignmentId} />
      </div>
    </div>
  );
};

export default AssignmentPage;