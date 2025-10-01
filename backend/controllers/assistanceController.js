import {
  getAllAssistances,
  getAssistanceById,
  addAssistance,
  updateAssistance,
  deleteAssistance,
} from '../services/assistancesService.js'


export async function getAssistances(req, res) {
  try {
    const data = await getAllAssistances()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getAssistance(req, res) {
  try {
    const data = await getAssistanceById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createAssistance(req, res) {
  try {
    const data = await addAssistance(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editAssistance(req, res) {
  try {
    const data = await updateAssistance(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeAssistance(req, res) {
  try {
    await deleteAssistance(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
