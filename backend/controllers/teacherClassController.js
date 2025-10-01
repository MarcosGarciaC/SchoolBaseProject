
import {
  getAllTeacherClasses,
  getTeacherClassById,
  addTeacherClass,
  updateTeacherClass,
  deleteTeacherClass,
} from '../services/teacherClassesService.js'


export async function getTeacherClasses(req, res) {
  try {
    const data = await getAllTeacherClasses()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getTeacherClass(req, res) {
  try {
    const data = await getTeacherClassById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createTeacherClass(req, res) {
  try {
    const data = await addTeacherClass(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editTeacherClass(req, res) {
  try {
    const data = await updateTeacherClass(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeTeacherClass(req, res) {
  try {
    await deleteTeacherClass(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
