import React, { useState, useContext, useEffect } from 'react';
import { SchoolContext } from '../../context/SchoolContext';
import './PaymentPage.css';

const PaymentPage = () => {
  const { debtors, fetchDebtors, activeStudents, fetchActiveStudents, addDebtor, payments, fetchPayments,
    tuitions, fetchTuitions, schooLevels, fetchSchoolLevels, discounts, fetchDiscounts, addStudentTuition,
    activeDebtorStudents, fetchActiveDebtorStudents
  } = useContext(SchoolContext);

  // Estado de la tabla de deudores (ahora usando datos reales)
  const [deudores, setDeudores] = useState([]);

  // Estados para filtros y búsqueda
  const [filtroAula, setFiltroAula] = useState('');
  const [terminoBusqueda, setTerminoBusqueda] = useState('');

  // Lista de estudiantes disponibles usando activeStudents del contexto.
  // Mapear la estructura esperada (ver muestra en la petición del usuario).
  const estudiantesDisponibles = (activeStudents && activeStudents.length > 0)
    ? activeStudents.map(s => {
      const tuition = Array.isArray(s.current_tuitions) && s.current_tuitions.length > 0
        ? s.current_tuitions[0]
        : null;

      const schoolLevel = tuition?.school_level || null;

      return {
        id: s.studentid,
        tuitionId: tuition?.student_tuitionid ?? null,
        nombre: [s.first_name, s.middle_name, s.last_name, s.second_last_name].filter(Boolean).join(' '),
        codigo: s.code_MINED ?? s.code_mined ?? s.code ?? '',
        aula: schoolLevel ? `${schoolLevel.grade} - ${schoolLevel.level}` : 'Sin aula',
        nivel: schoolLevel?.level || 'Sin nivel',
        grado: schoolLevel?.grade || 'Sin grado',
        tuition: tuition || null,
        raw: s
      };
    })
    : [];

  // Lista de estudiantes disponibles específicamente para crear deudores (viene de activeDebtorStudents)
  const estudiantesDisponiblesDeudor = (activeDebtorStudents && activeDebtorStudents.length > 0)
    ? activeDebtorStudents.map(s => {
      const tuition = Array.isArray(s.current_tuitions) && s.current_tuitions.length > 0
        ? s.current_tuitions[0]
        : null;

      const schoolLevel = tuition?.school_level || null;

      return {
        id: s.studentid,
        tuitionId: tuition?.student_tuitionid ?? null,
        nombre: [s.first_name, s.middle_name, s.last_name, s.second_last_name].filter(Boolean).join(' '),
        codigo: s.code_MINED ?? s.code_mined ?? s.code ?? '',
        aula: schoolLevel ? `${schoolLevel.grade} - ${schoolLevel.level}` : 'Sin aula',
        nivel: schoolLevel?.level || 'Sin nivel',
        grado: schoolLevel?.grade || 'Sin grado',
        tuition: tuition || null,
        raw: s
      };
    })
    : [];

  // Calcular fecha mínima (15 días desde hoy)
  const calcularFechaMinima = () => {
    const hoy = new Date();
    const fechaMinima = new Date(hoy);
    fechaMinima.setDate(hoy.getDate() + 15);
    return fechaMinima.toISOString().split('T')[0];
  };

  // Calcular fecha por defecto (15 días desde hoy)
  const calcularFechaPorDefecto = () => {
    return calcularFechaMinima();
  };

  // Cargar deudores al montar el componente
  useEffect(() => {
    fetchDebtors();
    // también cargar estudiantes activos inicialmente
    fetchActiveStudents();
  }, [fetchDebtors, fetchActiveStudents]);

  // Actualizar deudores cuando cambien los datos del contexto
  useEffect(() => {
    if (debtors && debtors.length > 0) {
      setDeudores(debtors);
    }
  }, [debtors]);

  // Filtrar deudores por aula y búsqueda
  const deudoresFiltrados = deudores.filter(deudor => {
    const coincideAula = !filtroAula || deudor.level === filtroAula;
    const coincideBusqueda = !terminoBusqueda ||
      deudor.studentName.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
      deudor.studentCode.toLowerCase().includes(terminoBusqueda.toLowerCase());

    return coincideAula && coincideBusqueda;
  });

  // Formatear fecha
  const formatearFecha = (fecha) => {
    if (!fecha) return 'Sin fecha';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Estados del modal de deudores
  const [modalOpen, setModalOpen] = useState(false);
  const [estudianteSeleccionado, setEstudianteSeleccionado] = useState(null);
  const [nuevoDeudor, setNuevoDeudor] = useState({
    estudianteId: '',
    matricula: '',
    infraestructura: '',
    tecnologia: '',
    biblioteca: '',
    seguro: '',
    fechaPago: calcularFechaPorDefecto(), // Fecha por defecto: 15 días desde hoy
  });

  // Estados del modal de nueva matrícula
  const [modalMatriculaOpen, setModalMatriculaOpen] = useState(false);
  const [filtrosMatricula, setFiltrosMatricula] = useState({
    tuition: '',
    grade: '',
    estudiante: '',
    busquedaEstudiante: ''
  });

  const [nuevaMatricula, setNuevaMatricula] = useState({
    estudianteId: '',
    montoMatricula: '',
    tuitionId: '',
    school_levelid: '',
    discountId: '',
    scholarship: false,
    fechaPago: calcularFechaPorDefecto(),
    observaciones: ''
  });

  // Obtener niveles únicos a partir de los tuitions (si existen)
  const nivelesUnicos = tuitions ? [...new Set(tuitions.map(t => t.level || '').filter(Boolean))] : [];

  // Grados disponibles vienen del fetchSchoolLevels (schooLevels)
  const gradosUnicos = schooLevels && schooLevels.length > 0 ? schooLevels : [];

  // Filtrar estudiantes basados en grado y búsqueda
  const estudiantesFiltrados = estudiantesDisponibles.filter(est => {
    const coincideGrado = !filtrosMatricula.grade || est.grado === filtrosMatricula.grade;
    const coincideBusqueda = !filtrosMatricula.busquedaEstudiante || 
      est.nombre.toLowerCase().includes(filtrosMatricula.busquedaEstudiante.toLowerCase()) ||
      est.codigo.toLowerCase().includes(filtrosMatricula.busquedaEstudiante.toLowerCase());
    
    return coincideGrado && coincideBusqueda;
  });

  // Cuando se abre el modal de deudores, refrescar la lista de estudiantes activos y resetear fecha
  useEffect(() => {
    if (modalOpen) {
      fetchActiveStudents();
      // Also refresh the list used for the debtor modal
      if (fetchActiveDebtorStudents) fetchActiveDebtorStudents();
      // Resetear la fecha a 15 días desde hoy cuando se abre el modal
      setNuevoDeudor(prev => ({
        ...prev,
        fechaPago: calcularFechaPorDefecto()
      }));
    }
  }, [modalOpen, fetchActiveStudents]);

  // Cuando se abre el modal de matrícula, refrescar estudiantes
  useEffect(() => {
    if (modalMatriculaOpen) {
      fetchActiveStudents();
      // Load tuitions, school levels and discounts when opening the matricula modal
      fetchTuitions();
      fetchSchoolLevels();
      fetchDiscounts();
    }
  }, [modalMatriculaOpen, fetchActiveStudents]);

  // Manejar selección de estudiante en modal de deudores
  const handleEstudianteChange = (e) => {
    const tuitionId = e.target.value;
    const estudiante = estudiantesDisponibles.find(est => String(est.tuitionId) === String(tuitionId));
    setEstudianteSeleccionado(estudiante || null);
    setNuevoDeudor({ ...nuevoDeudor, estudianteId: tuitionId });
  };

  // Manejar cambios en inputs del modal de deudores
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNuevoDeudor({ ...nuevoDeudor, [name]: value });
  };

  // Manejar cambios en filtros del modal de matrícula
  const handleFiltroMatriculaChange = (e) => {
    const { name, value } = e.target;
    setFiltrosMatricula(prev => ({ ...prev, [name]: value }));
  };

  // Manejar cambios en los inputs de nueva matrícula
  const handleMatriculaInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setNuevaMatricula(prev => ({ ...prev, [name]: checked }));
      return;
    }
    setNuevaMatricula(prev => ({ ...prev, [name]: value }));
  };

  // Manejar selección de estudiante en modal de matrícula
  const handleEstudianteMatriculaChange = (e) => {
    const studentId = e.target.value;
    const estudiante = estudiantesDisponibles.find(est => String(est.id) === String(studentId));
    
    setNuevaMatricula(prev => ({ 
      ...prev, 
      estudianteId: studentId 
    }));

    // Aquí podrías cargar información adicional del estudiante si es necesario
    if (estudiante) {
      console.log('Estudiante seleccionado:', estudiante);
    }
  };

  // Guardar nuevo deudor
  const guardarDeudor = async () => {
    if (!estudianteSeleccionado) {
      alert('Por favor selecciona un estudiante');
      return;
    }

    // Helper: si el campo está vacío ('') devolver null, si tiene valor devolver Number
    const parseOrNull = (v) => {
      if (v === '' || v === null || v === undefined) return null;
      const n = Number(v);
      return Number.isNaN(n) ? null : n;
    };

    const matricula = parseOrNull(nuevoDeudor.matricula);
    const infraestructura = parseOrNull(nuevoDeudor.infraestructura);
    const tecnologia = parseOrNull(nuevoDeudor.tecnologia);
    const biblioteca = parseOrNull(nuevoDeudor.biblioteca);
    const seguro = parseOrNull(nuevoDeudor.seguro);

    // date = hoy (YYYY-MM-DD)
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    // Usar la fecha seleccionada directamente (ya está en formato YYYY-MM-DD)
    const payday = nuevoDeudor.fechaPago || null;

    const payload = {
      student_tuitionid: Number(nuevoDeudor.estudianteId),
      tuition_fee_amount: matricula,
      forniture_amount: infraestructura,
      technology_amount: tecnologia,
      library_amount: biblioteca,
      school_ensurence_amount: seguro,
      date: dateStr,
      payday: payday, // Ya está en el formato correcto YYYY-MM-DD
      status: true
    };

    try {
      // Llamada real al backend para crear el deudor
      await addDebtor(payload);
      cerrarModal();
    } catch (err) {
      console.error('Error creando deudor:', err);
      alert('Error al crear deudor: ' + (err.response?.data?.message || err.message || 'Error desconocido'));
    }
  };

  // Guardar nueva matrícula
  const guardarMatricula = async () => {
    if (!nuevaMatricula.estudianteId) {
      alert('Por favor selecciona un estudiante');
      return;
    }
    // Validate required IDs for backend
    if (!nuevaMatricula.tuitionId) {
      alert('Por favor selecciona un plan de matrícula (tuition).');
      return;
    }

    if (!nuevaMatricula.school_levelid) {
      alert('Por favor selecciona el grado (school level).');
      return;
    }

    try {
      const payload = {
        studentid: Number(nuevaMatricula.estudianteId),
        tuitionid: Number(nuevaMatricula.tuitionId),
        discountid: nuevaMatricula.discountId ? Number(nuevaMatricula.discountId) : null,
        school_levelid: Number(nuevaMatricula.school_levelid),
        tuition_date: nuevaMatricula.fechaPago,
        scholarship: Boolean(nuevaMatricula.scholarship)
      };

      await addStudentTuition(payload);
      alert('Matrícula agregada exitosamente');
      cerrarModalMatricula();
    } catch (error) {
      console.error('Error al guardar matrícula:', error);
      alert('Error al guardar matrícula: ' + (error.response?.data?.message || error.message || 'Error desconocido'));
    }
  };

  // Cerrar modal de deudores y limpiar formulario
  const cerrarModal = () => {
    setModalOpen(false);
    setEstudianteSeleccionado(null);
    setNuevoDeudor({
      estudianteId: '',
      matricula: '',
      infraestructura: '',
      tecnologia: '',
      biblioteca: '',
      seguro: '',
      fechaPago: calcularFechaPorDefecto(), // Resetear a fecha por defecto
    });
  };

  // Cerrar modal de matrícula y limpiar formulario
  const cerrarModalMatricula = () => {
    setModalMatriculaOpen(false);
    setFiltrosMatricula({
      tuition: '',
      grade: '',
      estudiante: '',
      busquedaEstudiante: ''
    });
    setNuevaMatricula({
      estudianteId: '',
      montoMatricula: '',
      tuitionId: '',
      school_levelid: '',
      discountId: '',
      scholarship: false,
      fechaPago: calcularFechaPorDefecto(),
      observaciones: ''
    });
  };

  return (
    <div className="payment-page">
      <h1>Manejo de Pagos de Matrículas</h1>

      {/* SECCIÓN: Alumnos con Deudas */}
      <div className="debtors-section">
        <div className="debtors-header">
          <h2>Alumnos con Deudas</h2>

          <div className="attendance-tools">
            <div className="report-load">
              <button onClick={fetchDebtors} style={{display:'flex', alignContent:'center', alignItems:'center', justifyContent:'center',
                background:'transparent'
              }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-clockwise" viewBox="0 0 16 16">
                <path fill-rule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z" />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466" />
              </svg></button>
              <label>Seleccionar Aula:</label>
              <select
                className="school-level-select"
                value={filtroAula}
                onChange={(e) => setFiltroAula(e.target.value)}
              >
                <option value="">Todas las aulas</option>
                <option value="Primaria">Primaria</option>
                <option value="Secundaria">Secundaria</option>
              </select>
            </div>

            <div className="search-wrapper_tb">
              <input
                className="search-box_tb"
                placeholder="Buscar por nombre"
                value={terminoBusqueda}
                onChange={(e) => setTerminoBusqueda(e.target.value)}
              />
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="gray" viewBox="0 0 16 16">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </div>
            <div className='report-load'>
              <button className="add-debtor-btn" onClick={() => setModalOpen(true)}>
                + Agregar Deudor
              </button>
            </div>
          </div>
        </div>

        <table className="debtors-table">
          <thead>
            <tr>
              <th>Nombre del Alumno</th>
              <th>Código estudiante</th>
              <th>Aula</th>
              <th>Matrícula</th>
              <th>Infraestructura</th>
              <th>Tecnología</th>
              <th>Biblioteca</th>
              <th>Seguro Escolar</th>
              <th>Pendiente</th>
              <th>Fecha de pago</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {deudoresFiltrados.length === 0 ? (
              <tr>
                <td colSpan="12" style={{ textAlign: 'center', color: '#999', padding: '30px' }}>
                  {debtors.length === 0 ? 'En hora buena! No tienes deudores : )' : 'No hay deudores que coincidan con los filtros'}
                </td>
              </tr>
            ) : (
              deudoresFiltrados.map((deudor, index) => (
                <tr key={deudor.debtorid || index}>
                  <td>{deudor.studentName}</td>
                  <td>{deudor.studentCode}</td>
                  <td>{deudor.grade} - {deudor.level}</td>
                  <td>${deudor.tuitionFee}</td>
                  <td>${deudor.forniture}</td>
                  <td>${deudor.technology}</td>
                  <td>${deudor.library}</td>
                  <td>${deudor.ensurance}</td>
                  <td style={{ fontWeight: 'bold', color: '#FF414B' }}>
                    <p style={{ borderRadius: '18px', background: '#FFF4F9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3px' }}>
                      ${deudor.totalDebt}
                    </p>
                  </td>
                  <td>{formatearFecha(deudor.payday)}</td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    <button className="send-reminder-btn" title="Enviar recordatorio">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 1.59 2.498C8 14 8 13 8 12.5a4.5 4.5 0 0 1 5.026-4.47zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471z" />
                        <path d="M12.5 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7m.5-5v1.5a.5.5 0 0 1-1 0V11a.5.5 0 0 1 1 0m0 3a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0" />
                      </svg>
                    </button>
                    <button className="btn-action" title="Editar">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z" />
                      </svg>
                    </button>
                    <button className="btn-action btn-delete" title="Eliminar">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z" />
                        <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL PARA AGREGAR DEUDOR */}
      {modalOpen && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Agregar Nuevo Deudor</h3>

            <div className="form-group">
              <label>Seleccionar Estudiante</label>
              <select value={nuevoDeudor.estudianteId} onChange={handleEstudianteChange}>
                <option value="">Seleccionar estudiante</option>
                {estudiantesDisponiblesDeudor.map((est) => (
                  <option
                    key={est.id}
                    value={est.tuitionId ?? ''}
                    disabled={!est.tuitionId}
                  >
                    {est.nombre} - {est.codigo} ({est.aula}){!est.tuitionId ? ' — SIN MATRICULA' : ''}
                  </option>
                ))}
              </select>
            </div>

            {estudianteSeleccionado && (
              <>
                <p style={{ color: '#2c3e50', fontWeight: '500', margin: '15px 0 10px' }}>
                  Estudiante seleccionado: <strong>{estudianteSeleccionado.nombre}</strong>
                </p>

                <div className="form-grid">
                  <div className="form-group">
                    <label>Matrícula ($)</label>
                    <input type="number" name="matricula" value={nuevoDeudor.matricula} onChange={handleInputChange} placeholder="200" disabled={!estudianteSeleccionado} />
                  </div>
                  <div className="form-group">
                    <label>Infraestructura ($)</label>
                    <input type="number" name="infraestructura" value={nuevoDeudor.infraestructura} onChange={handleInputChange} placeholder="50" disabled={!estudianteSeleccionado} />
                  </div>
                  <div className="form-group">
                    <label>Tecnología ($)</label>
                    <input type="number" name="tecnologia" value={nuevoDeudor.tecnologia} onChange={handleInputChange} placeholder="30" disabled={!estudianteSeleccionado} />
                  </div>
                  <div className="form-group">
                    <label>Biblioteca ($)</label>
                    <input type="number" name="biblioteca" value={nuevoDeudor.biblioteca} onChange={handleInputChange} placeholder="20" disabled={!estudianteSeleccionado} />
                  </div>
                  <div className="form-group">
                    <label>Seguro Escolar ($)</label>
                    <input type="number" name="seguro" value={nuevoDeudor.seguro} onChange={handleInputChange} placeholder="10" disabled={!estudianteSeleccionado} />
                  </div>
                  <div className="form-group">
                    <label>Fecha límite de pago</label>
                    <input
                      type="date"
                      name="fechaPago"
                      value={nuevoDeudor.fechaPago}
                      onChange={handleInputChange}
                      disabled={!estudianteSeleccionado}
                      min={calcularFechaMinima()} // Fecha mínima: 15 días desde hoy
                    />
                    <small style={{ color: '#666', fontSize: '12px' }}>
                      Fecha mínima: {formatearFecha(calcularFechaMinima())}
                    </small>
                  </div>
                </div>

                <div className="modal-actions">
                  <button onClick={guardarDeudor} className="save-btn" disabled={!estudianteSeleccionado}>Guardar Deudor</button>
                  <button onClick={cerrarModal} className="cancel-btn">Cancelar</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* SECCIÓN: Colección de Pagos */}
      <div className="debtors-section">
        <div className="debtors-header">
          <h2>Colección de Pagos</h2>
          <div className="attendance-tools">
            <div className="report-load">
              <button onClick={fetchPayments} style={{ display: 'flex' }}>
                Cargar
              </button>
              <button 
                className="add-debtor-btn" 
                onClick={() => setModalMatriculaOpen(true)}
                style={{ marginLeft: '10px' }}
              >
                + Nueva Matrícula
              </button>
            </div>

            <div className="search-wrapper_tb">
              <input
                className="search-box_tb"
                placeholder="Buscar por nombre"
                value={terminoBusqueda}
                onChange={(e) => setTerminoBusqueda(e.target.value)}
              />
            </div>
          </div>

          <table className="debtors-table">
            <thead>
              <tr>
                <th>Nombre del Alumno</th>
                <th>Código estudiante</th>
                <th>Aula</th>
                <th>Fecha Matrícula</th>
                <th>Pago Matrícula</th>
                <th>Pago Aranceles</th>
                <th>Total Pagado</th>
                <th>Pendiente</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const list = payments?.data ?? payments ?? [];
                if (!list || list.length === 0) {
                  return (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', color: '#999', padding: '30px' }}>
                        {list.length === 0 ? 'No hay registros de pagos' : 'Cargando...'}
                      </td>
                    </tr>
                  );
                }

                const formatMoney = (v) => (v == null ? '$0' : `$${Number(v).toLocaleString()}`);

                return list
                  .filter(item => {
                    const matchesAula = !filtroAula || (item.aula && item.aula.includes(filtroAula));
                    const matchesSearch = !terminoBusqueda || (item.nombre_alumno && item.nombre_alumno.toLowerCase().includes(terminoBusqueda.toLowerCase()));
                    return matchesAula && matchesSearch;
                  })
                  .map((p, idx) => (
                    <tr key={idx}>
                      <td>{p.nombre_alumno}</td>
                      <td>{p.codigo_estudiante}</td>
                      <td>{p.aula}</td>
                      <td>{formatearFecha(p.fecha_matricula)}</td>
                      <td>{formatMoney(p.pago_matricula)}</td>
                      <td>{formatMoney(p.pago_aranceles)}</td>
                      <td>{formatMoney(p.total_pagado)}</td>
                      <td style={{ fontWeight: 'bold', color: p.pendiente_por_pagar > 0 ? '#FF414B' : '#2EA44F' }}>
                        {formatMoney(p.pendiente_por_pagar)}
                      </td>
                      <td>{p.estado}</td>
                    </tr>
                  ));
              })()}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL PARA NUEVA MATRÍCULA */}
      {modalMatriculaOpen && (
        <div className="modal-overlay" onClick={cerrarModalMatricula}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <h3>Agregar Nueva Matrícula</h3>



            <div className="form-group">
              <label>Buscar Estudiante</label>
              <input
                type="text"
                name="busquedaEstudiante"
                value={filtrosMatricula.busquedaEstudiante}
                onChange={handleFiltroMatriculaChange}
                placeholder="Buscar por nombre o código..."
              />
            </div>

            <div className="form-group">
              <label>Descuento</label>
              <select name="discountId" value={nuevaMatricula.discountId} onChange={handleMatriculaInputChange}>
                <option value="">Sin descuento</option>
                {discounts && discounts.map(d => (
                  <option key={d.discountid} value={d.discountid}>{`${d.type} (${d.percent}%)`}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Seleccionar Estudiante</label>
              <select 
                name="estudiante" 
                value={nuevaMatricula.estudianteId} 
                onChange={handleEstudianteMatriculaChange}
              >
                <option value="">Seleccionar estudiante</option>
                {estudiantesFiltrados.map(est => (
                  <option key={est.id} value={est.id}>
                    {est.nombre} - {est.codigo} ({est.aula})
                  </option>
                ))}
              </select>
              <small style={{ color: '#666', fontSize: '12px' }}>
                {estudiantesFiltrados.length} estudiantes encontrados
              </small>
            </div>

            {nuevaMatricula.estudianteId && (
              <>
                <div className="form-group">
                  <label>Plan de Matrícula Seleccionado</label>
                  <select name="tuitionId" value={nuevaMatricula.tuitionId} onChange={handleMatriculaInputChange}>
                    <option value="">Seleccionar plan</option>
                    {tuitions && tuitions.map(t => (
                      <option key={t.tuitionid} value={t.tuitionid}>{`$${t.tuition_fee} — ${t.level || 'General'}`}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Grado (seleccionado)</label>
                  <select name="school_levelid" value={nuevaMatricula.school_levelid} onChange={handleMatriculaInputChange}>
                    <option value="">Seleccionar grado</option>
                    {schooLevels && schooLevels.map(sl => (
                      <option key={sl.school_levelid} value={sl.school_levelid}>{`${sl.grade} — ${sl.level}`}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Fecha de Pago</label>
                  <input
                    type="date"
                    name="fechaPago"
                    value={nuevaMatricula.fechaPago}
                    onChange={handleMatriculaInputChange}
                    min={calcularFechaMinima()}
                  />
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="checkbox" name="scholarship" checked={nuevaMatricula.scholarship} onChange={handleMatriculaInputChange} />
                  <label>¿Becado?</label>
                </div>
              </>
            )}

            <div className="modal-actions">
              <button 
                onClick={guardarMatricula} 
                className="save-btn"
                disabled={!nuevaMatricula.estudianteId || !nuevaMatricula.tuitionId || !nuevaMatricula.school_levelid}
              >
                Guardar Matrícula
              </button>
              <button onClick={cerrarModalMatricula} className="cancel-btn">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentPage;