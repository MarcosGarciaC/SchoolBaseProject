
import {
  getAllStudentsTutors,
  getStudentTutorById,
  addStudentTutor,
  updateStudentTutor,
  deleteStudentTutor,
} from '../services/studentsTutorsService.js'


export async function getStudentsTutors(req, res) {
  try {
    const data = await getAllStudentsTutors()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getStudentTutor(req, res) {
  try {
    const data = await getStudentTutorById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createStudentTutor(req, res) {
  try {
    const data = await addStudentTutor(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editStudentTutor(req, res) {
  try {
    const data = await updateStudentTutor(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeStudentTutor(req, res) {
  try {
    await deleteStudentTutor(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
