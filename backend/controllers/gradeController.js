
import {
  getAllGrades,
  getGradeById,
  addGrade,
  updateGrade,
  deleteGrade,
  getStudentsWithGradesByAssignment,
} from '../services/gradesService.js'


export async function getGrades(req, res) {
  try {
    const data = await getAllGrades()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getGrade(req, res) {
  try {
    const data = await getGradeById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createGrade(req, res) {
  try {
    const data = await addGrade(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editGrade(req, res) {
  try {
    const data = await updateGrade(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeGrade(req, res) {
  try {
    await deleteGrade(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getStudentsWithGradesByAssignmentController(req, res) {
  try {
    const { classID, assignmentID } = req.params
    const data = await getStudentsWithGradesByAssignment(classID, assignmentID)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
