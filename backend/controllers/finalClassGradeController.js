import {
  getAllFinalClassGrades,
  getFinalClassGradeById,
  addFinalClassGrade,
  updateFinalClassGrade,
  deleteFinalClassGrade,
} from '../services/finalClassGradeService.js'
//BORRAR TODO EL CONTROLADOR DE FINAL GRADE

export async function getFinalClassGrades(req, res) {
  try {
    const data = await getAllFinalClassGrades()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getFinalClassGrade(req, res) {
  try {
    const data = await getFinalClassGradeById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createFinalClassGrade(req, res) {
  try {
    const data = await addFinalClassGrade(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editFinalClassGrade(req, res) {
  try {
    const data = await updateFinalClassGrade(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeFinalClassGrade(req, res) {
  try {
    await deleteFinalClassGrade(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
