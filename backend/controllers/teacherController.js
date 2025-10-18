
import {
  getAllTeachers,
  getTeacherById,
  addTeacher,
  updateTeacher,
  deleteTeacher,
  getTeachersReport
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
