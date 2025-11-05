import React from 'react'
import './Payments.css'
const Payments = () => {
  return (
    <div className='payments-box'>
      <div className="tuition-info__box">
        <h1>Matricula del año 2025</h1>
        <div className="tuition-details">
          <div className="tuition-details__left">
            <p>Monto de pago de matricula: $35</p>
            <p>Fecha de salida de estudiante: 3 Diciembre 2025</p>
          </div>
          <div className="tuition-details__right">
            <p>Descuento aplicado: 5%</p>
            <p>Pago de aranceles: Completo</p>
          </div>
        </div>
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
              <td>incompleto</td>
              <td>$12</td>
              <td>8</td>
            </tr>
          </tbody>
        </table>
      </div>
      
    </div>
  )
}

export default Payments
