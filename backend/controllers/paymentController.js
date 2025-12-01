
import {
  getAllPayments,
  getPaymentById,
  addPayment,
  updatePayment,
  deletePayment,
  getStudentsWhoOweMonth,
  getPayersByMonthAndYear,
  getPaymentsReport
} from '../services/paymentsService.js'

export async function getPayments(req, res) {
  try {
    const data = await getAllPayments()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getPayment(req, res) {
  try {
    const data = await getPaymentById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function createPayment(req, res) {
  try {
    const data = await addPayment(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editPayment(req, res) {
  try {
    const data = await updatePayment(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
} 

export async function removePayment(req, res) {
  try {
    await deletePayment(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Listar deudores (no pagaron)
export async function getDebtorsByMonth(req, res) {
  try {
    const { month, year } = req.params
    const data = await getStudentsWhoOweMonth(parseInt(month), parseInt(year))
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Listar pagadores (sí pagaron)
export async function getPayersByMonth(req, res) {
  try {
    const { month, year } = req.params

    // Validar que los valores existan y sean numéricos
    if (!month || !year || isNaN(month) || isNaN(year)) {
      return res.status(400).json({ error: 'Parámetros de mes o año inválidos' })
    }

    const data = await getPayersByMonthAndYear(Number(month), Number(year))

    // Si no hay resultados, devolver 404 con mensaje claro
    if (!data || data.length === 0) {
      return res.status(404).json({ message: 'No se encontraron estudiantes que pagaron en ese mes.' })
    }

    res.status(200).json(data)
  } catch (error) {
    console.error('❌ Error en getPayersByMonth:', error.message)
    res.status(500).json({ error: 'Error al obtener los pagadores del mes' })
  }
}

// Obtener reporte de pagos
export async function getPaymentsReportController(req, res) {
  try {
    const data = await getPaymentsReport();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}