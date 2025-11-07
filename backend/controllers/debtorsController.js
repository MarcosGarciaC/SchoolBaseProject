import {
  getAllDebtors,
  getDebtorById,
  addDebtor,
  updateDebtor,
  deleteDebtor,
  getDebtorsWithDetails,
  getDebtorsWithDetailsByStudentId
} from '../services/debtorsService.js'

/** Obtener todos los deudores */
export async function getDebtors(req, res) {
  try {
    const data = await getAllDebtors()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

/** Obtener un deudor por ID */
export async function getDebtor(req, res) {
  try {
    const data = await getDebtorById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

/** Crear un nuevo registro de deudor */
export async function createDebtor(req, res) {
  try {
    const data = await addDebtor(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

/** Editar un registro de deudor */
export async function editDebtor(req, res) {
  try {
    const data = await updateDebtor(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

/** Eliminar un registro de deudor */
export async function removeDebtor(req, res) {
  try {
    await deleteDebtor(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

/** Obtener deudores con detalles (nombre, nivel, matrícula, total, etc.) */
export async function getDebtorsDetails(req, res) {
  try {
    const data = await getDebtorsWithDetails()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

/** Obtener deudores con detalles por studentID */
export async function getDebtorsDetailsByStudent(req, res) {
  try {
    const { studentid } = req.params
    const data = await getDebtorsWithDetailsByStudentId(studentid)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
