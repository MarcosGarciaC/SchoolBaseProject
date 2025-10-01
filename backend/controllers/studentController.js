
import {
  getAllStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
} from '../services/studentsService.js'


export async function getStudents(req, res) {
  try {
    const data = await getAllStudents()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getStudent(req, res) {
  try {
    const data = await getStudentById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createStudent(req, res) {
  try {
    const data = await addStudent(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editStudent(req, res) {
  try {
    const data = await updateStudent(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeStudent(req, res) {
  try {
    await deleteStudent(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
