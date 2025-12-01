import React, { useState, useEffect, useContext } from 'react';
import './MonthlyPayments.css';
import { SchoolContext } from '../../../context/SchoolContext';

const MonthlyPayments = () => {
  const { monthlyPayments, fetchMonthlyPayments, activeStudents, fetchActiveStudents, addPayment } = useContext(SchoolContext);

  // Estados para filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [enrollmentYearFilter, setEnrollmentYearFilter] = useState('todos');
  const [monthFilter, setMonthFilter] = useState('todos');
  
  // Estado para el modal de nuevo pago
  const [modalOpen, setModalOpen] = useState(false);
  const [nuevoPago, setNuevoPago] = useState({
    student_tuitionID: '',
    studentName: '',
    paymentDate: new Date().toISOString().split('T')[0],
    months: '',
    paymentAmount: ''
  });

  // Cargar datos al montar el componente
  useEffect(() => {
    fetchMonthlyPayments();
    fetchActiveStudents();
  }, [fetchMonthlyPayments, fetchActiveStudents]);

  // Lista de meses para el filtro y selección
  const meses = [
    { value: 'todos', label: 'Todos los meses' },
    { value: 'Enero', label: 'Enero' },
    { value: 'Febrero', label: 'Febrero' },
    { value: 'Marzo', label: 'Marzo' },
    { value: 'Abril', label: 'Abril' },
    { value: 'Mayo', label: 'Mayo' },
    { value: 'Junio', label: 'Junio' },
    { value: 'Julio', label: 'Julio' },
    { value: 'Agosto', label: 'Agosto' },
    { value: 'Septiembre', label: 'Septiembre' },
    { value: 'Octubre', label: 'Octubre' },
    { value: 'Noviembre', label: 'Noviembre' },
    { value: 'Diciembre', label: 'Diciembre' }
  ];

  // Filtrar pagos según término de búsqueda y filtros
  const filteredPayments = monthlyPayments.filter(payment => {
    const cleanStatus = payment.Estado.replace(/^[✅⏳❓]/, '').trim(); // Remover emoji para filtrado
    
    const matchesSearch = 
      payment.Estudiante.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment["Código MINED"].toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'todos' || 
      (statusFilter === 'Completado' && cleanStatus === 'Pagado') || 
      cleanStatus === statusFilter;

    const matchesYear = enrollmentYearFilter === 'todos' || 
      payment["Año Matrícula"].toString() === enrollmentYearFilter;
    
    const matchesMonth = monthFilter === 'todos' || 
      (payment.Mes && payment.Mes.toLowerCase().includes(monthFilter.toLowerCase()));
    
    return matchesSearch && matchesStatus && matchesYear && matchesMonth;
  });

  // Obtener años únicos para el filtro
  const uniqueYears = [...new Set(monthlyPayments.map(p => p["Año Matrícula"]))].sort((a, b) => b - a);

  // Formatear fecha para mostrar (asumiendo formato DD/MM/YYYY en datos fetched)
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const [day, month, year] = dateString.split('/');
    return `${day}/${month}/${year}`;
  };

  // Formatear cantidad de pago
  const formatCurrency = (amount) => {
    return `$${parseFloat(amount).toFixed(2)}`;
  };

  // Obtener clase CSS para el estado
  const getStatusClass = (status) => {
    const cleanStatus = status.replace(/^[✅⏳❓]/, '').trim();
    switch (cleanStatus) {
      case 'Pagado':
        return 'status-completed';
      case 'Pendiente':
        return 'status-pending';
      case 'Vencido':
      case 'No registrado':
        return 'status-overdue';
      default:
        return '';
    }
  };

  // Manejar refrescar datos
  const handleRefresh = () => {
    fetchMonthlyPayments();
    fetchActiveStudents();
    alert('Datos actualizados');
  };

  // Manejar selección de estudiante
  const handleStudentSelect = (e) => {
    const selectedId = e.target.value;
    if (!selectedId) {
      setNuevoPago(prev => ({
        ...prev,
        student_tuitionID: '',
        studentName: '',
        paymentAmount: ''
      }));
      return;
    }

    const selectedStudent = activeStudents.find(student => 
      student.studentid.toString() === selectedId
    );

    if (selectedStudent && selectedStudent.current_tuitions?.[0]) {
      const tuition = selectedStudent.current_tuitions[0];
      setNuevoPago(prev => ({
        ...prev,
        student_tuitionID: tuition.student_tuitionid.toString(),
        studentName: `${selectedStudent.first_name} ${selectedStudent.last_name}`,
        paymentAmount: tuition.school_level.monthly_payment.toString()
      }));
    }
  };

  // Manejar cambios en el formulario de nuevo pago
  const handleNuevoPagoChange = (e) => {
    const { name, value } = e.target;
    setNuevoPago(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Guardar nuevo pago
  const guardarNuevoPago = async () => {
    if (!nuevoPago.student_tuitionID || !nuevoPago.paymentDate || !nuevoPago.months) {
      alert('Por favor complete los campos obligatorios: Estudiante, Fecha de Pago y Mes');
      return;
    }

    try {
      const paymentData = {
        student_tuitionid: Number(nuevoPago.student_tuitionID),
        payment_date: nuevoPago.paymentDate,
        payment_amount: Number(nuevoPago.paymentAmount),
        status: true,  // Asumiendo pagado/completo
        months: nuevoPago.months
      };

      await addPayment(paymentData);
      alert('Pago agregado exitosamente');
      fetchMonthlyPayments();
      cerrarModal();
    } catch (error) {
      console.error('Error al guardar el pago:', error);
      alert('Error al guardar el pago');
    }
  };

  // Cerrar modal y limpiar formulario
  const cerrarModal = () => {
    setModalOpen(false);
    setNuevoPago({
      student_tuitionID: '',
      studentName: '',
      paymentDate: new Date().toISOString().split('T')[0],
      months: '',
      paymentAmount: ''
    });
  };

  return (
    <div className="monthly-payments-section">
      <div className="monthly-payments-header">
        <h2>Pagos Mensuales</h2>
        <div className="attendance-tools">
          <div className="report-load">
            <button 
              onClick={handleRefresh} 
              className="refresh-btn"
              title="Actualizar datos"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-arrow-clockwise" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z" />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466" />
              </svg>
            </button>
            <label>Estado:</label>
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="todos">Todos</option>
              <option value="Completado">Completado</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Vencido">Vencido</option>
            </select>
          </div>

          <div className="search-wrapper_tb">
            <input
              className="search-box_tb"
              placeholder="Buscar por estudiante o código"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="report-load">
            <label>Mes:</label>
            <select
              className="filter-select"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
            >
              {meses.map((mes) => (
                <option key={mes.value} value={mes.value}>
                  {mes.label}
                </option>
              ))}
            </select>
          </div>

          <div className="report-load">
            <label>Año matrícula:</label>
            <select
              className="filter-select"
              value={enrollmentYearFilter}
              onChange={(e) => setEnrollmentYearFilter(e.target.value)}
            >
              <option value="todos">Todos</option>
              {uniqueYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div className="report-load">
            <button 
              className="add-payment-btn"
              onClick={() => setModalOpen(true)}
            >
              + Agregar Pago
            </button>
          </div>
        </div>
      </div>

      <table className="monthly-payments-table">
        <thead>
          <tr>
            <th>Estudiante</th>
            <th>Código MINED</th>
            <th>Año Matrícula</th>
            <th>Fecha de Pago</th>
            <th>Monto</th>
            <th>Estado</th>
            <th>Meses</th>
            <th>Grado</th>
            <th>Nivel</th>
          </tr>
        </thead>
        <tbody>
          {filteredPayments.length === 0 ? (
            <tr>
              <td colSpan="9" style={{ textAlign: 'center', color: '#999', padding: '30px' }}>
                No hay pagos que coincidan con los filtros
              </td>
            </tr>
          ) : (
            filteredPayments.map((payment, index) => (
              <tr key={index}>
                <td>{payment.Estudiante}</td>
                <td className="mined-code">{payment["Código MINED"]}</td>
                <td className="enrollment-year">{payment["Año Matrícula"]}</td>
                <td className="payment-date">{formatDate(payment["Fecha de Pago"])}</td>
                <td className="payment-amount">{formatCurrency(payment.Monto)}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(payment.Estado)}`}>
                    {payment.Estado}
                  </span>
                </td>
                <td className="payment-months">{payment.Mes}</td>
                <td>{payment.Grado}</td>
                <td>{payment.Nivel}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="table-summary">
        <span>Mostrando {filteredPayments.length} de {monthlyPayments.length} registros</span>
        <div className="status-legend">
          <span className="legend-title">Leyenda:</span>
          <span className="legend-item">
            <span className="legend-color completed"></span> Pagado
          </span>
          <span className="legend-item">
            <span className="legend-color pending"></span> Pendiente
          </span>
          <span className="legend-item">
            <span className="legend-color overdue"></span> Vencido
          </span>
        </div>
      </div>

      {/* Modal para agregar nuevo pago */}
      {modalOpen && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Agregar Nuevo Pago</h3>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Seleccionar Estudiante *</label>
                <select
                  value={nuevoPago.student_tuitionID}
                  onChange={handleStudentSelect}
                  required
                >
                  <option value="">-- Seleccione un estudiante --</option>
                  {activeStudents.map(student => (
                    <option 
                      key={student.studentid} 
                      value={student.studentid}
                    >
                      {student.first_name} {student.last_name} - {student.code_MINED}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Fecha de Pago *</label>
                <input
                  type="date"
                  name="paymentDate"
                  value={nuevoPago.paymentDate}
                  onChange={handleNuevoPagoChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Mes *</label>
                <select
                  name="months"
                  value={nuevoPago.months}
                  onChange={handleNuevoPagoChange}
                  required
                >
                  <option value="">-- Seleccione un mes --</option>
                  {meses.filter(m => m.value !== 'todos').map(mes => (
                    <option key={mes.value} value={mes.value}>
                      {mes.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="modal-actions">
              <button 
                onClick={guardarNuevoPago} 
                className="save-btn"
                disabled={!nuevoPago.student_tuitionID || !nuevoPago.paymentDate || !nuevoPago.months}
              >
                Guardar Pago
              </button>
              <button onClick={cerrarModal} className="cancel-btn">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthlyPayments;