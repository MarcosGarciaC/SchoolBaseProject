// controllers/assistanceController.js
import {
  getAllAssistances,
  getAssistanceById,
  addAssistance,
  updateAssistance,
  deleteAssistance,
  getAssistancesWithDetails,
} from '../services/assistancesService.js'

// Obtener todas las asistencias
export async function getAssistances(req, res) {
  try {
    const data = await getAllAssistances()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Obtener asistencia por ID
export async function getAssistance(req, res) {
  try {
    const data = await getAssistanceById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Crear asistencia
export async function createAssistance(req, res) {
  try {
    const data = await addAssistance(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Editar asistencia
export async function editAssistance(req, res) {
  try {
    const data = await updateAssistance(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Eliminar asistencia
export async function removeAssistance(req, res) {
  try {
    await deleteAssistance(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Obtener reporte detallado de asistencias
export async function getAllAssistancesReport(req, res) {
  try {
    const data = await getAssistancesWithDetails();
    if (!data || data.length === 0) {
      return res.status(200).json([]); // o res.status(404).json({ error: 'No assistances found for the report' });
    }
    res.json(data);
  } catch (error) {
    console.error("Error en getAllAssistancesReport:", error);
    res.status(500).json({ message: 'Error fetching assistances report', error: error.message });
  }
}
