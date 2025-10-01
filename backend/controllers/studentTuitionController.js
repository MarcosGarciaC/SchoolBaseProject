
import {
  getAllStudentTuitions,
  getStudentTuitionById,
  addStudentTuition,
  updateStudentTuition,
  deleteStudentTuition,
} from '../services/studentTuitionsService.js'


export async function getStudentTuitions(req, res) {
  try {
    const data = await getAllStudentTuitions()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getStudentTuition(req, res) {
  try {
    const data = await getStudentTuitionById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createStudentTuition(req, res) {
  try {
    const data = await addStudentTuition(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editStudentTuition(req, res) {
  try {
    const data = await updateStudentTuition(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeStudentTuition(req, res) {
  try {
    await deleteStudentTuition(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
