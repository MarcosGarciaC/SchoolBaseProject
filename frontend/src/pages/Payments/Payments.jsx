import React, { useEffect, useContext } from 'react';
import './Payments.css';
import { SchoolContext } from '../../context/SchoolContext.jsx';

const Payments = () => {
  const { lastTuitionAndPayments, fetchLastTuitionAndPayments } = useContext(SchoolContext);

  // Puedes reemplazar este id con el del estudiante logueado
  const studentId = 1;

  useEffect(() => {
    fetchLastTuitionAndPayments(studentId);
  }, [studentId]);

  const tuition = lastTuitionAndPayments?.tuition;
  const payments = tuition?.payments || [];

  return (
    <div className='payments-box'>
      {/* --- MATRÍCULA --- */}
      <div className="tuition-info__box">
        <h1>Matricula del año 2025</h1>

        <div className="tuition-details">
          <div className="tuition-details__left">
            <p><strong>Monto de pago de matrícula:</strong> ${tuition?.tuitions?.tuition_fee || 0}</p>
            <p><strong>Fecha de matrícula:</strong> {tuition?.tuition_date || 'No registrada'}</p>
          </div>
          <div className="tuition-details__right">
            <p><strong>Beca aplicada:</strong> {tuition?.scholarship ? 'Sí' : 'No'}</p>
            <p><strong>Pago de aranceles:</strong> {tuition?.tuitions?.status ? 'Completo' : 'Incompleto'}</p>
          </div>
        </div>

        {/* --- Tabla de aranceles (SIN CAMBIOS) --- */}
        <div className="tuition-table__wrapper">
          <table>
            <thead>
              <tr>
                <th>Arancel</th>
                <th>Estado</th>
                <th>Monto a pagar</th>
                <th>Total pagado</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Biblioteca</td>
                <td><span className="status-badge status-present">{tuition?.tuitions?.library ? 'Pagado' : 'Pendiente'}</span></td>
                <td>$10</td>
                <td>{tuition?.tuitions?.library ? '$10' : '$0'}</td>
              </tr>
              <tr>
                <td>Mobiliario</td>
                <td><span className="status-badge status-present">{tuition?.tuitions?.forniture ? 'Pagado' : 'Pendiente'}</span></td>
                <td>$20</td>
                <td>{tuition?.tuitions?.forniture ? '$20' : '$0'}</td>
              </tr>
              <tr>
                <td>Tecnología</td>
                <td><span className="status-badge status-present">{tuition?.tuitions?.technology ? 'Pagado' : 'Pendiente'}</span></td>
                <td>$10</td>
                <td>{tuition?.tuitions?.technology ? '$10' : '$0'}</td>
              </tr>
              <tr>
                <td>Seguro Escolar</td>
                <td><span className="status-badge status-present">{tuition?.tuitions?.school_ensurance ? 'Pagado' : 'Pendiente'}</span></td>
                <td>$5</td>
                <td>{tuition?.tuitions?.school_ensurance ? '$5' : '$0'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* --- PAGO DE MENSUALIDADES --- */}
      <div className="monthly-payments__box">
        <h2>Pago de Mensualidades</h2>

        <div className="tuition-table__wrapper">
          <table>
            <thead>
              <tr>
                <th>Mes</th>
                <th>Estado</th>
                <th>Monto a pagar</th>
                <th>Fecha de pago</th>
              </tr>
            </thead>
            <tbody>
              {payments.length > 0 ? (
                payments.map((pago, index) => (
                  <tr key={index}>
                    <td>{pago.months}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          pago.status ? 'status-present' : 'status-absent'
                        }`}
                      >
                        {pago.status ? 'Pagado' : 'Pendiente'}
                      </span>
                    </td>
                    <td>${pago.payment_amount}</td>
                    <td>{pago.payment_date || 'Sin fecha'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '10px' }}>
                    No hay pagos registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Payments;
