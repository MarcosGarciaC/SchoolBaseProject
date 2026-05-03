import React, { useContext, useEffect, useState, useRef } from 'react';
import './AssignmentPage.css';
import { SchoolContext } from '../../context/SchoolContext';
import GradesPage from '../../components/Grades/GradesPage';
import axios from 'axios';

const AssignmentPage = () => {
  const { assignments, fetchAssignments } = useContext(SchoolContext);
  const [localAssignments, setLocalAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const levelClassId = localStorage.getItem('selectedClass');
  const [searchTerm, setSearchTerm] = useState("");
  const [errors, setErrors] = useState({});
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  useEffect(() => {
    const loadAssignments = async () => {
      if (levelClassId) {
        setLoading(true);
        try {
          await fetchAssignments(levelClassId);
        } catch (error) {
          console.error('Error loading assignments:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    loadAssignments();
  }, [fetchAssignments, levelClassId]);

  useEffect(() => {
    if (assignments && Array.isArray(assignments)) {
      setLocalAssignments(assignments.map(asg => ({ 
        ...asg, 
        isEditing: false, 
        isNew: false,
        semester_cut: asg.semester_cut || 'I P'
      })));
    }
  }, [assignments]);

  const validateAssignment = (assignment) => {
    const newErrors = {};
    
    if (!assignment.title || assignment.title.trim() === '') {
      newErrors.title = 'El título es requerido';
    }
    
    if (assignment.max_score !== '' && assignment.max_score !== null && assignment.max_score !== undefined) {
      const maxScore = parseFloat(assignment.max_score);
      if (isNaN(maxScore)) {
        newErrors.max_score = 'Debe ser un número válido';
      } else if (maxScore < 0) {
        newErrors.max_score = 'No puede ser negativo';
      } else if (maxScore > 100) {
        newErrors.max_score = 'El valor no puede ser mayor a 100';
      }
    }
    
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

  // CORREGIR: Esta función es la que causa el problema
  const handleAddRow = () => {
    const newId = Date.now() * -1; // Usar timestamp negativo para ID único
    const newRow = {
      assignmentid: newId,
      title: '',
      description: '',
      due_date: '',
      max_score: '',
      semester_cut: 'I P',
      isNew: true,
      isEditing: true,
    };
    
    // Agregar nueva fila al principio o al final
    setLocalAssignments(prev => [...prev, newRow]);
    
    // Seleccionar la nueva fila
    setSelectedAssignmentId(newId);
    
    // Limpiar errores
    setErrors(prev => ({ ...prev, [newId]: {} }));
  };

  const getLocalIndexById = (assignmentId) => {
    if (!assignmentId) return -1;
    return localAssignments.findIndex(a => {
      return a.assignmentid === assignmentId;
    });
  };

  const handleChange = (assignmentId, field, value) => {
    const idx = getLocalIndexById(assignmentId);
    if (idx === -1) return;
    
    const updatedAssignments = [...localAssignments];
    
    if (field === 'max_score') {
      if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
        updatedAssignments[idx][field] = value;
      }
    } else {
      updatedAssignments[idx][field] = value;
    }

    setLocalAssignments(updatedAssignments);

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

  const handleEditRow = (assignmentId) => {
    const idx = getLocalIndexById(assignmentId);
    if (idx === -1) return;
    
    const updated = localAssignments.map((asg, index) => {
      if (index === idx) {
        return { ...asg, isEditing: true, original: { ...asg } };
      }
      return asg;
    });
    
    setLocalAssignments(updated);
    setErrors(prev => ({ ...prev, [assignmentId]: {} }));
  };

  const handleCancelRow = (assignmentId) => {
    const idx = getLocalIndexById(assignmentId);
    if (idx === -1) return;
    
    const assignment = localAssignments[idx];
    
    if (assignment.isNew) {
      // Eliminar fila nueva
      const updated = localAssignments.filter(asg => asg.assignmentid !== assignmentId);
      setLocalAssignments(updated);
      
      // Limpiar selección si esta fila estaba seleccionada
      if (selectedAssignmentId === assignmentId) {
        setSelectedAssignmentId(null);
      }
      
      // Limpiar errores
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[assignmentId];
        return copy;
      });
    } else {
      // Restaurar fila existente
      const updated = localAssignments.map((asg, index) => {
        if (index === idx && asg.original) {
          const { original, ...rest } = asg;
          return { ...original, isEditing: false };
        }
        return asg;
      });
      
      setLocalAssignments(updated);
      setErrors(prev => ({ ...prev, [assignmentId]: {} }));
    }
  };

  const validateMaxScoreInRealTime = async (assignmentId, semester_cut, max_score) => {
    try {
      const response = await axios.post(`${url}/api/assignments/validate-total`, {
        level_classesid: levelClassId,
        semester_cut: semester_cut || 'I P',
        max_score: max_score || 0,
        excludeAssignmentId: assignmentId > 0 ? assignmentId : null
      });

      if (response.data && response.data.success) {
        return {
          isValid: response.data.isValid,
          message: response.data.message,
          total: response.data.total
        };
      }
    } catch (error) {
      console.error('Error validating in real time:', error);
    }
    return null;
  };

  const handleSaveRow = async (assignmentId) => {
    const idx = getLocalIndexById(assignmentId);
    if (idx === -1) return;
    
    const asg = localAssignments[idx];
    
    // Validar
    const validationErrors = validateAssignment(asg);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(prev => ({
        ...prev,
        [assignmentId]: validationErrors
      }));
      return;
    }
    
    const data = {
      title: asg.title.trim(),
      description: asg.description?.trim() || '',
      due_date: asg.due_date || null,
      max_score: asg.max_score ? Number(asg.max_score) : null,
      semester_cut: asg.semester_cut || 'I P',
      level_classesid: levelClassId,
    };

    try {
      let response;
      if (asg.isNew) {
        response = await axios.post(`${url}/api/assignments`, data);
      } else {
        response = await axios.put(`${url}/api/assignments/edit/${asg.assignmentid}`, data);
      }

      if (response.data && response.data.validationError) {
        setErrors(prev => ({
          ...prev,
          [assignmentId]: { 
            ...prev[assignmentId], 
            max_score: response.data.message,
            validationError: true
          }
        }));
        return;
      }

      if (response.data && response.data.success) {
        // Recargar asignaciones
        await fetchAssignments(levelClassId);
        
        // Limpiar selección
        setSelectedAssignmentId(null);
        
        // Limpiar errores
        setErrors(prev => ({ ...prev, [assignmentId]: {} }));
      } else {
        throw new Error('Error al guardar la asignación');
      }
    } catch (error) {
      console.error('Error saving assignment:', error);
      
      if (error.response?.data?.validationError) {
        setErrors(prev => ({
          ...prev,
          [assignmentId]: { 
            ...prev[assignmentId], 
            max_score: error.response.data.message,
            validationError: true
          }
        }));
      } else {
        setErrors(prev => ({
          ...prev,
          [assignmentId]: { 
            ...prev[assignmentId], 
            server: error.response?.data?.message || 'Error al guardar. Intente nuevamente.' 
          }
        }));
      }
    }
  };

  const handleDeleteRow = async (assignmentId) => {
    const idx = getLocalIndexById(assignmentId);
    if (idx === -1) return;
    
    const asg = localAssignments[idx];

    if (asg.isNew) {
      // Eliminar fila nueva del estado local
      const updated = localAssignments.filter(item => item.assignmentid !== assignmentId);
      setLocalAssignments(updated);
      
      // Limpiar selección
      if (selectedAssignmentId === assignmentId) {
        setSelectedAssignmentId(null);
      }
      
      // Limpiar errores
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[assignmentId];
        return copy;
      });
    } else {
      if (window.confirm('¿Está seguro de eliminar esta asignación?')) {
        try {
          const response = await axios.delete(`${url}/api/assignments/${asg.assignmentid}`);
          if (response.status === 204) {
            // Recargar asignaciones
            await fetchAssignments(levelClassId);
          }
        } catch (error) {
          console.error('Error deleting assignment:', error);
          alert('No se pudo eliminar la asignación');
        }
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
  
  // Filtrar asignaciones visibles - CORREGIDO
  const visibleAssignments = (() => {
    if (!Array.isArray(localAssignments)) return [];
    
    // Primero filtrar por término de búsqueda
    const filtered = localAssignments.filter(asg => {
      const title = asg.title || '';
      return title.toLowerCase().includes(searchTerm.toLowerCase());
    });
    
    // Si hay una fila seleccionada O hay filas nuevas, mostrar solo esas
    const hasNew = localAssignments.some(a => a.isNew);
    
    if (selectedAssignmentId !== null || hasNew) {
      return filtered.filter(asg => 
        asg.assignmentid === selectedAssignmentId || asg.isNew
      );
    }
    
    return filtered;
  })();

  // Componente Skeleton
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

  if (!levelClassId) {
    return (
      <div className="assignments-box">
        <h2 className="assignments-title">Asignaciones</h2>
        <div className="no-class-selected">
          <p>No se ha seleccionado ninguna clase. Por favor, seleccione una clase primero.</p>
        </div>
      </div>
    );
  }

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
                  <button className="add-btn" onClick={handleAddRow} title="Agregar nueva asignación">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="table-responsive">
                {visibleAssignments.length > 0 ? (
                  <table className="assignments-table">
                    <thead>
                      <tr>
                        <th></th>
                        <th>No</th>
                        <th>Asignación</th>
                        <th>Clase</th>
                        <th>Tipo</th>
                        <th>Nota Máx</th>
                        <th>Parcial</th>
                        <th>Entrega</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleAssignments.map((asg, index) => {
                        const assignmentErrors = errors[asg.assignmentid] || {};
                        const hasErrors = Object.keys(assignmentErrors).length > 0;
                        const className = asg.full_class_name || asg.class_name || localStorage.getItem('selectedClassName') || '';
                        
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
                                    value={asg.title || ''}
                                    onChange={(e) => handleChange(asg.assignmentid, 'title', e.target.value)}
                                    maxLength={100}
                                  />
                                  {assignmentErrors.title && (
                                    <div className="assignment-error-message">{assignmentErrors.title}</div>
                                  )}
                                </div>
                              ) : (
                                asg.title || "—"
                              )}
                            </td>
                            <td data-label="Clase">{className || '—'}</td>
                            <td data-label="Descripción">
                              {asg.isEditing || asg.isNew ? (
                                <input
                                  type="text"
                                  className="input-cell"
                                  placeholder="Descripción"
                                  value={asg.description || ''}
                                  onChange={(e) => handleChange(asg.assignmentid, 'description', e.target.value)}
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
                                    value={asg.max_score || ''}
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      handleChange(asg.assignmentid, 'max_score', value);
                                      
                                      // Validar en tiempo real
                                      if (asg.semester_cut && value) {
                                        validateMaxScoreInRealTime(
                                          asg.assignmentid,
                                          asg.semester_cut,
                                          value
                                        ).then(validation => {
                                          if (validation && !validation.isValid) {
                                            setErrors(prev => ({
                                              ...prev,
                                              [asg.assignmentid]: {
                                                ...prev[asg.assignmentid],
                                                max_score: validation.message,
                                                validationTotal: validation.total
                                              }
                                            }));
                                          }
                                        });
                                      }
                                    }}
                                    min="0"
                                    max="100"
                                    step="0.01"
                                  />
                                  {assignmentErrors.max_score && (
                                    <div className="assignment-error-message">
                                      {assignmentErrors.max_score}
                                      {assignmentErrors.validationTotal && (
                                        <span style={{fontSize: '0.75rem', display: 'block'}}>
                                          Total acumulado: {assignmentErrors.validationTotal}/100
                                        </span>
                                      )}
                                    </div>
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
                                  value={asg.semester_cut || 'I P'}
                                  onChange={(e) => handleChange(asg.assignmentid, 'semester_cut', e.target.value)}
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
                                    value={asg.due_date || ''}
                                    onChange={(e) => handleChange(asg.assignmentid, 'due_date', e.target.value)}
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
                                  <button className="save-btn" onClick={() => handleSaveRow(asg.assignmentid)} title="Guardar">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425a.247.247 0 0 1 .02-.022z" />
                                    </svg>
                                  </button>
                                  <button className="cancel-btn" onClick={() => handleCancelRow(asg.assignmentid)} title="Cancelar">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z" />
                                    </svg>
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button className="edit-btn" onClick={() => handleEditRow(asg.assignmentid)} title="Editar">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                                    </svg>
                                  </button>
                                  <button className="delete-btn" onClick={() => handleDeleteRow(asg.assignmentid)} title="Eliminar">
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
                    <p>No hay asignaciones registradas. <button onClick={handleAddRow} style={{background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', textDecoration: 'underline'}}>Agregar una nueva</button></p>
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