
import {
  getAllGradeClasses,
  getGradeClassById,
  addGradeClass,
  updateGradeClass,
  deleteGradeClass,
} from '../services/gradeClassesService.js'


export async function getGradeClasses(req, res) {
  try {
    const data = await getAllGradeClasses()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getGradeClass(req, res) {
  try {
    const data = await getGradeClassById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createGradeClass(req, res) {
  try {
    const data = await addGradeClass(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editGradeClass(req, res) {
  try {
    const data = await updateGradeClass(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeGradeClass(req, res) {
  try {
    await deleteGradeClass(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
