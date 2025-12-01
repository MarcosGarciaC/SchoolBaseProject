import React, { useState } from 'react';
import './MonthlyPayments.css';

const MonthlyPayments = () => {
  // Datos de ejemplo para la tabla
  const [payments, setPayments] = useState([
    {
      id: 1,
      paymentId: "PAY-001",
      studentName: "Ana María López",
      minedCode: "MINED-2023-001",
      enrollmentYear: 2023,
      tuitionId: "TUI-2023-001",
      paymentDate: "2024-01-15",
      paymentAmount: 125.50,
      status: "Completado",
      months: "Enero, Febrero, Marzo"
    },
    {
      id: 2,
      paymentId: "PAY-002",
      studentName: "Carlos Javier Rodríguez",
      minedCode: "MINED-2023-002",
      enrollmentYear: 2023,
      tuitionId: "TUI-2023-002",
      paymentDate: "2024-01-20",
      paymentAmount: 130.00,
      status: "Completado",
      months: "Enero"
    },
    {
      id: 3,
      paymentId: "PAY-003",
      studentName: "María Fernanda González",
      minedCode: "MINED-2024-001",
      enrollmentYear: 2024,
      tuitionId: "TUI-2024-001",
      paymentDate: "2024-02-05",
      paymentAmount: 150.75,
      status: "Pendiente",
      months: "Febrero, Marzo"
    },
    {
      id: 4,
      paymentId: "PAY-004",
      studentName: "José Antonio Pérez",
      minedCode: "MINED-2023-003",
      enrollmentYear: 2023,
      tuitionId: "TUI-2023-003",
      paymentDate: "2024-02-10",
      paymentAmount: 125.50,
      status: "Completado",
      months: "Febrero"
    },
    {
      id: 5,
      paymentId: "PAY-005",
      studentName: "Lucía Elena Sánchez",
      minedCode: "MINED-2024-002",
      enrollmentYear: 2024,
      tuitionId: "TUI-2024-002",
      paymentDate: "2024-02-28",
      paymentAmount: 0.00,
      status: "Vencido",
      months: "Marzo"
    },
    {
      id: 6,
      paymentId: "PAY-006",
      studentName: "Roberto Carlos Díaz",
      minedCode: "MINED-2022-001",
      enrollmentYear: 2022,
      tuitionId: "TUI-2022-001",
      paymentDate: "2024-03-01",
      paymentAmount: 140.25,
      status: "Completado",
      months: "Marzo"
    }
  ]);

  // Estados para filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [enrollmentYearFilter, setEnrollmentYearFilter] = useState('todos');
  const [monthFilter, setMonthFilter] = useState('todos');
  
  // Estado para el modal de nuevo pago
  const [modalOpen, setModalOpen] = useState(false);
  const [nuevoPago, setNuevoPago] = useState({
    studentName: '',
    minedCode: '',
    enrollmentYear: new Date().getFullYear(),
    tuitionId: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentAmount: '',
    status: 'Pendiente',
    months: ''
  });

  // Lista de meses para el filtro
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
  const filteredPayments = payments.filter(payment => {
    const matchesSearch = 
      payment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.minedCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.paymentId?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'todos' || payment.status === statusFilter;
    const matchesYear = enrollmentYearFilter === 'todos' || 
      payment.enrollmentYear.toString() === enrollmentYearFilter;
    
    const matchesMonth = monthFilter === 'todos' || 
      (payment.months && payment.months.toLowerCase().includes(monthFilter.toLowerCase()));
    
    return matchesSearch && matchesStatus && matchesYear && matchesMonth;
  });

  // Obtener años únicos para el filtro
  const uniqueYears = [...new Set(payments.map(p => p.enrollmentYear))].sort((a, b) => b - a);

  // Formatear fecha para mostrar
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Formatear cantidad de pago
  const formatCurrency = (amount) => {
    return `$${parseFloat(amount).toFixed(2)}`;
  };

  // Obtener clase CSS para el estado
  const getStatusClass = (status) => {
    switch (status) {
      case 'Completado':
        return 'status-completed';
      case 'Pendiente':
        return 'status-pending';
      case 'Vencido':
        return 'status-overdue';
      default:
        return '';
    }
  };

  // Manejar refrescar datos
  const handleRefresh = () => {
    // Aquí normalmente harías una llamada a la API
    // Por ahora solo mostramos un mensaje
    alert('Datos actualizados');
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
  const guardarNuevoPago = () => {
    if (!nuevoPago.studentName || !nuevoPago.paymentAmount || !nuevoPago.paymentDate) {
      alert('Por favor complete los campos obligatorios: Estudiante, Monto y Fecha');
      return;
    }

    const nuevoPagoConId = {
      id: payments.length + 1,
      paymentId: `PAY-${String(payments.length + 1).padStart(3, '0')}`,
      ...nuevoPago,
      paymentAmount: parseFloat(nuevoPago.paymentAmount),
      enrollmentYear: parseInt(nuevoPago.enrollmentYear)
    };

    setPayments(prev => [...prev, nuevoPagoConId]);
    cerrarModal();
    alert('Pago agregado exitosamente');
  };

  // Cerrar modal y limpiar formulario
  const cerrarModal = () => {
    setModalOpen(false);
    setNuevoPago({
      studentName: '',
      minedCode: '',
      enrollmentYear: new Date().getFullYear(),
      tuitionId: '',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentAmount: '',
      status: 'Pendiente',
      months: ''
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
              placeholder="Buscar por estudiante, código o ID"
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
            <th>ID Matrícula</th>
            <th>Fecha de Pago</th>
            <th>Monto</th>
            <th>Estado</th>
            <th>Meses</th>
          </tr>
        </thead>
        <tbody>
          {filteredPayments.length === 0 ? (
            <tr>
              <td colSpan="8" style={{ textAlign: 'center', color: '#999', padding: '30px' }}>
                No hay pagos que coincidan con los filtros
              </td>
            </tr>
          ) : (
            filteredPayments.map((payment) => (
              <tr key={payment.id}>
                <td>{payment.studentName}</td>
                <td className="mined-code">{payment.minedCode}</td>
                <td className="enrollment-year">{payment.enrollmentYear}</td>
                <td className="tuition-id">{payment.tuitionId}</td>
                <td className="payment-date">{formatDate(payment.paymentDate)}</td>
                <td className="payment-amount">{formatCurrency(payment.paymentAmount)}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(payment.status)}`}>
                    {payment.status}
                  </span>
                </td>
                <td className="payment-months">{payment.months}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="table-summary">
        <span>Mostrando {filteredPayments.length} de {payments.length} registros</span>
        <div className="status-legend">
          <span className="legend-title">Leyenda:</span>
          <span className="legend-item">
            <span className="legend-color completed"></span> Completado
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
                <label>Nombre del Estudiante *</label>
                <input
                  type="text"
                  name="studentName"
                  value={nuevoPago.studentName}
                  onChange={handleNuevoPagoChange}
                  placeholder="Ej: Ana María López"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Código MINED</label>
                <input
                  type="text"
                  name="minedCode"
                  value={nuevoPago.minedCode}
                  onChange={handleNuevoPagoChange}
                  placeholder="Ej: MINED-2023-001"
                />
              </div>
              
              <div className="form-group">
                <label>Año de Matrícula</label>
                <select
                  name="enrollmentYear"
                  value={nuevoPago.enrollmentYear}
                  onChange={handleNuevoPagoChange}
                >
                  {[2022, 2023, 2024, 2025].map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>ID de Matrícula</label>
                <input
                  type="text"
                  name="tuitionId"
                  value={nuevoPago.tuitionId}
                  onChange={handleNuevoPagoChange}
                  placeholder="Ej: TUI-2023-001"
                />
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
                <label>Monto ($) *</label>
                <input
                  type="number"
                  name="paymentAmount"
                  value={nuevoPago.paymentAmount}
                  onChange={handleNuevoPagoChange}
                  placeholder="Ej: 125.50"
                  step="0.01"
                  min="0"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Estado</label>
                <select
                  name="status"
                  value={nuevoPago.status}
                  onChange={handleNuevoPagoChange}
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="Completado">Completado</option>
                  <option value="Vencido">Vencido</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Meses</label>
                <input
                  type="text"
                  name="months"
                  value={nuevoPago.months}
                  onChange={handleNuevoPagoChange}
                  placeholder="Ej: Enero, Febrero, Marzo"
                />
              </div>
            </div>
            
            <div className="modal-actions">
              <button 
                onClick={guardarNuevoPago} 
                className="save-btn"
                disabled={!nuevoPago.studentName || !nuevoPago.paymentAmount || !nuevoPago.paymentDate}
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