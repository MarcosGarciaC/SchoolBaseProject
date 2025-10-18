
import {
  getAllSchoolGrades,
  getSchoolGradeById,
  addSchoolGrade,
  updateSchoolGrade,
  deleteSchoolGrade,
  getAllGradesInfo
} from '../services/schoolGradesService.js'


export async function getSchoolGrades(req, res) {
  try {
    const data = await getAllSchoolGrades()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getSchoolGrade(req, res) {
  try {
    const data = await getSchoolGradeById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createSchoolGrade(req, res) {
  try {
    const data = await addSchoolGrade(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editSchoolGrade(req, res) {
  try {
    const data = await updateSchoolGrade(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeSchoolGrade(req, res) {
  try {
    await deleteSchoolGrade(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
export async function getGradesInfo(req, res) {
  try {
    const data = await getAllGradesInfo()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}