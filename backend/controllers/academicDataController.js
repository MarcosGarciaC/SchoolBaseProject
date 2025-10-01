//the controller are very important, maybe you wonder, Why?
// its important because, you work clean, also in the controller you are doing the methods https for the server
import {
  getAllAcademicData,
  getAcademicDataById,
  addAcademicData,
  updateAcademicData,
  deleteAcademicData,
} from '../services/academicDataService.js'

export async function getAcademicData(req, res) {
  try {
    const data = await getAllAcademicData()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getAcademicDataByID(req, res) {
  try {
    const data = await getAcademicDataById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createAcademicData(req, res) {
  try {
    const data = await addAcademicData(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editAcademicData(req, res) {
  try {
    const data = await updateAcademicData(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeAcademicData(req, res) {
  try {
    await deleteAcademicData(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
