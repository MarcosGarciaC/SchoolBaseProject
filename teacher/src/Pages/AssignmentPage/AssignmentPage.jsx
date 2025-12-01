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
  const [errors, setErrors] = useState({}); // Para manejar errores por fila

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

  const validateAssignment = (assignment, index) => {
    const newErrors = {};
    
    // Validar título
    if (!assignment.title || assignment.title.trim() === '') {
      newErrors.title = 'El título es requerido';
    }
    
    // Validar nota máxima
    if (assignment.max_score !== '' && assignment.max_score !== null) {
      const maxScore = parseFloat(assignment.max_score);
      if (isNaN(maxScore)) {
        newErrors.max_score = 'Debe ser un número válido';
      } else if (maxScore < 0) {
        newErrors.max_score = 'No puede ser negativo';
      } else if (maxScore > 1000) { // Límite razonable
        newErrors.max_score = 'El valor es demasiado alto';
      }
    }
    
    // Validar fecha
    if (assignment.due_date) {
      const dueDate = new Date(assignment.due_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (dueDate < today) {
        newErrors.due_date = 'La fecha no puede ser en el pasado';
      }
    }
    
    return newErrors;
  };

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
    // Limpiar error de la nueva fila
    setErrors(prev => ({ ...prev, [-newId]: {} }));
  };

  const handleChange = (index, field, value) => {
    const updatedAssignments = [...localAssignments];
    const assignmentId = updatedAssignments[index].assignmentid;
    
    // Para nota máxima, validar que no sea negativa
    if (field === 'max_score') {
      // Permitir vacío, números positivos y 0
      if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
        updatedAssignments[index][field] = value;
      } else {
        return; // No actualizar si es negativo
      }
    } else {
      updatedAssignments[index][field] = value;
    }
    
    setLocalAssignments(updatedAssignments);
    
    // Limpiar error específico del campo cuando se modifica
    if (errors[assignmentId]?.[field]) {
      setErrors(prev => ({
        ...prev,
        [assignmentId]: {
          ...prev[assignmentId],
          [field]: ''
        }
      }));
    }
  };

  const handleEditRow = (index) => {
    const updated = [...localAssignments];
    updated[index].isEditing = true;
    updated[index].original = { ...updated[index] };
    setLocalAssignments(updated);
    // Limpiar errores al empezar a editar
    setErrors(prev => ({ ...prev, [updated[index].assignmentid]: {} }));
  };

  const handleCancelRow = (index) => {
    const updated = [...localAssignments];
    const assignmentId = updated[index].assignmentid;
    
    if (updated[index].isNew) {
      updated.splice(index, 1);
      // Eliminar errores de la fila cancelada
      const newErrors = { ...errors };
      delete newErrors[assignmentId];
      setErrors(newErrors);
    } else {
      updated[index] = { ...updated[index].original };
      delete updated[index].original;
      updated[index].isEditing = false;
      // Limpiar errores al cancelar
      setErrors(prev => ({ ...prev, [assignmentId]: {} }));
    }
    setLocalAssignments(updated);
  };

  const handleSaveRow = async (index) => {
    const asg = localAssignments[index];
    const assignmentId = asg.assignmentid;
    
    // Validar antes de guardar
    const validationErrors = validateAssignment(asg, index);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(prev => ({
        ...prev,
        [assignmentId]: validationErrors
      }));
      return; // No guardar si hay errores
    }
    
    const data = {
      title: asg.title.trim(),
      description: asg.description?.trim() || '',
      due_date: asg.due_date || null,
      max_score: asg.max_score ? Number(asg.max_score) : null,
      semester_cut: asg.semester_cut || '',
      level_classesid: levelClassId,
    };

    try {
      if (asg.isNew) {
        await addAssignment(data, levelClassId);
      } else {
        await updateAssignment(asg.assignmentid, data, levelClassId);
      }
      await fetchAssignments(levelClassId);
      // Limpiar errores después de guardar exitosamente
      setErrors(prev => ({ ...prev, [assignmentId]: {} }));
    } catch (error) {
      console.error('Error saving assignment:', error);
      // Mostrar error de servidor si existe
      setErrors(prev => ({
        ...prev,
        [assignmentId]: { 
          ...prev[assignmentId], 
          server: 'Error al guardar. Intente nuevamente.' 
        }
      }));
    }
  };

  const handleDeleteRow = async (index) => {
    const asg = localAssignments[index];
    const assignmentId = asg.assignmentid;
    
    if (asg.isNew) {
      const updated = [...localAssignments];
      updated.splice(index, 1);
      setLocalAssignments(updated);
      // Eliminar errores de la fila eliminada
      const newErrors = { ...errors };
      delete newErrors[assignmentId];
      setErrors(newErrors);
    } else {
      if (window.confirm('¿Está seguro de eliminar esta asignación?')) {
        await deleteAssignment(asg.assignmentid, levelClassId);
      }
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
                  <div className="search-wrapper_asg">
                    <input
                      className="search-box_asg"
                      placeholder="Buscar asignación..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                      <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                    </svg>
                  </div>
                  <button className="add-btn" onClick={handleAddRow}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="table-responsive">
                {filteredAssignments.length > 0 ? (
                  <table className="assignments-table">
                    <thead>
                      <tr>
                        <th></th>
                        <th>No</th>
                        <th>Asignación</th>
                        <th>Tipo</th>
                        <th>Nota Máx</th>
                        <th>Parcial</th>
                        <th>Entrega</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAssignments.map((asg, index) => {
                        const assignmentErrors = errors[asg.assignmentid] || {};
                        const hasErrors = Object.keys(assignmentErrors).length > 0;
                        
                        return (
                          <tr
                            key={asg.assignmentid}
                            className={`${asg.isNew ? 'new-row' : ''} ${asg.assignmentid === selectedAssignmentId ? 'selected-row' : ''} ${hasErrors ? 'error-row' : ''}`}
                          >
                            <td data-label="Sel">
                              {!asg.isNew && !asg.isEditing && (
                                <input
                                  type="checkbox"
                                  className="checkbox-id"
                                  checked={asg.assignmentid === selectedAssignmentId}
                                  onChange={(e) => handleCheckboxChange(asg.assignmentid, e.target.checked)}
                                />
                              )}
                            </td>
                            <td data-label="No">{String(index + 1).padStart(2, "0")}</td>
                            <td data-label="Título">
                              {asg.isEditing || asg.isNew ? (
                                <div className="input-with-error">
                                  <input
                                    type="text"
                                    className={`input-cell ${assignmentErrors.title ? 'error-input' : ''}`}
                                    placeholder="Título de la asignación"
                                    value={asg.title}
                                    onChange={(e) => handleChange(index, 'title', e.target.value)}
                                    maxLength={100}
                                  />
                                  {assignmentErrors.title && (
                                    <div className="assignment-error-message">{assignmentErrors.title}</div>
                                  )}
                                </div>
                              ) : (
                                asg.title
                              )}
                            </td>
                            <td data-label="Descripción">
                              {asg.isEditing || asg.isNew ? (
                                <input
                                  type="text"
                                  className="input-cell"
                                  placeholder="Descripción"
                                  value={asg.description}
                                  onChange={(e) => handleChange(index, 'description', e.target.value)}
                                  maxLength={200}
                                />
                              ) : (
                                <span className="description-text">{asg.description || "—"}</span>
                              )}
                            </td>
                            <td data-label="Nota">
                              {asg.isEditing || asg.isNew ? (
                                <div className="input-with-error">
                                  <input
                                    type="number"
                                    className={`input-cell ${assignmentErrors.max_score ? 'error-input' : ''}`}
                                    placeholder="100"
                                    value={asg.max_score}
                                    onChange={(e) => handleChange(index, 'max_score', e.target.value)}
                                    min="0"
                                    max="1000"
                                    step="0.01"
                                  />
                                  {assignmentErrors.max_score && (
                                    <div className="assignment-error-message">{assignmentErrors.max_score}</div>
                                  )}
                                </div>
                              ) : (
                                asg.max_score ? `${asg.max_score} pts` : "—"
                              )}
                            </td>
                            <td data-label="Parcial">
                              {asg.isEditing || asg.isNew ? (
                                <select
                                  className="input-cell select-cell"
                                  value={asg.semester_cut}
                                  onChange={(e) => handleChange(index, 'semester_cut', e.target.value)}
                                >
                                  <option value="">Seleccionar</option>
                                  <option value="I P">I Parcial</option>
                                  <option value="II P">II Parcial</option>
                                  <option value="III P">III Parcial</option>
                                  <option value="IV P">IV Parcial</option>
                                </select>
                              ) : (
                                <span className="partial-badge">{asg.semester_cut || "—"}</span>
                              )}
                            </td>
                            <td data-label="Fecha">
                              {asg.isEditing || asg.isNew ? (
                                <div className="input-with-error">
                                  <input
                                    type="date"
                                    className={`input-cell ${assignmentErrors.due_date ? 'error-input' : ''}`}
                                    value={asg.due_date}
                                    onChange={(e) => handleChange(index, 'due_date', e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                  />
                                  {assignmentErrors.due_date && (
                                    <div className="assignment-error-message">{assignmentErrors.due_date}</div>
                                  )}
                                </div>
                              ) : (
                                asg.due_date ? new Date(asg.due_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : "—"
                              )}
                            </td>
                            <td data-label="Acciones" className="actions">
                              {asg.isEditing || asg.isNew ? (
                                <>
                                  <button className="save-btn" onClick={() => handleSaveRow(index)} title="Guardar">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425a.247.247 0 0 1 .02-.022z" />
                                    </svg>
                                  </button>
                                  <button className="cancel-btn" onClick={() => handleCancelRow(index)} title="Cancelar">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z" />
                                    </svg>
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button className="edit-btn" onClick={() => handleEditRow(index)} title="Editar">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                                    </svg>
                                  </button>
                                  <button className="delete-btn" onClick={() => handleDeleteRow(index)} title="Eliminar">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                    </svg>
                                  </button>
                                </>
                              )}
                              {assignmentErrors.server && (
                                <div className="server-error-message">{assignmentErrors.server}</div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <div className="no-assignments">
                    <p>No hay asignaciones registradas.</p>
                  </div>
                )}
              </div>
            </>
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