
import {
  getAllGradeClasses,
  getGradeClassById,
  addGradeClass,
  updateGradeClass,
  deleteGradeClass,
  getStudentGradesByLatestTuition,
} from '../services/gradeClassesService.js'


export async function getGradeClasses(req, res) {
  try {
    const data = await getAllGradeClasses()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getGradeClass(req, res) {
  try {
    const data = await getGradeClassById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createGradeClass(req, res) {
  try {
    const data = await addGradeClass(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editGradeClass(req, res) {
  try {
    const data = await updateGradeClass(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeGradeClass(req, res) {
  try {
    await deleteGradeClass(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Controlador para obtener las notas de la matrícula más reciente de un estudiante
export async function getStudentGradesLatest(req, res) {
  try {
    const { studentId } = req.params
    // aceptar className tanto por query (?className=...) como por ruta /:className
    const className = req.query.className || req.params.className
    if (!studentId) {
      return res.status(400).json({ error: 'studentId parameter is required' })
    }

    // forward optional className (from query or params) to service for filtering by class name
    const data = await getStudentGradesByLatestTuition(studentId, className)
    return res.json(data)
  } catch (error) {
    // Propagar errores internos con 500
    return res.status(500).json({ error: error.message })
  }
}
