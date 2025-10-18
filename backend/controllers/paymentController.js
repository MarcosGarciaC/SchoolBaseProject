
import {
  getAllPayments,
  getPaymentById,
  addPayment,
  updatePayment,
  deletePayment,
  getStudentsWhoOweMonth,
  getPayersByMonthAndYear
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
    const data = await getPayersByMonthAndYear(parseInt(month), parseInt(year))
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
