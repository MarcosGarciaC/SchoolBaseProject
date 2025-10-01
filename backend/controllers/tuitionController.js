import {
  getAllTuitions,
  getTuitionById,
  addTuition,
  updateTuition,
  deleteTuition,
} from '../services/tuitionsService.js'


export async function getTuitions(req, res) {
  try {
    const data = await getAllTuitions()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getTuition(req, res) {
  try {
    const data = await getTuitionById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createTuition(req, res) {
  try {
    const data = await addTuition(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editTuition(req, res) {
  try {
    const data = await updateTuition(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeTuition(req, res) {
  try {
    await deleteTuition(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
