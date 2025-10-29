
import {
  getAllTeachers,
  getTeacherById,
  addTeacher,
  updateTeacher,
  deleteTeacher,
  getTeachersReport,
  getTeachersReportById
} from '../services/teachersServices.js'

export async function getTeachers(req, res) {
  try {
    const data = await getAllTeachers()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getTeacher(req, res) {
  try {
    const data = await getTeacherById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function createTeacher(req, res) {
  try {
    const data = await addTeacher(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function editTeacher(req, res) {
  try {
    const data = await updateTeacher(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function removeTeacher(req, res) {
  try {
    await deleteTeacher(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Controlador para el reporte de maestros
export async function getReportTeachers(req, res) {
  try {
    const data = await getTeachersReport()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Controlador para obtener el reporte del maestro guía de un school_level específico
export async function getReportTeacherById(req, res) {
  try {
    const { schoolLevelId } = req.params
    const data = await getTeachersReportById(schoolLevelId)
    if (!data) {
      return res.status(404).json({ error: 'Teacher report not found for the given schoolLevelId' })
    }
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
