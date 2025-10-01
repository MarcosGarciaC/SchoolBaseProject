import {
  getAllTutors,
  getTutorById,
  addTutor,
  updateTutor,
  deleteTutor,
} from '../services/tutorsService.js'


export async function getTutors(req, res) {
  try {
    const data = await getAllTutors()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getTutor(req, res) {
  try {
    const data = await getTutorById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createTutor(req, res) {
  try {
    const data = await addTutor(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editTutor(req, res) {
  try {
    const data = await updateTutor(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeTutor(req, res) {
  try {
    await deleteTutor(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
