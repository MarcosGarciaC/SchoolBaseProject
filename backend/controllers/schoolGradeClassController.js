import {
  getAllSchoolGradesClasses,
  getSchoolGradesClassById,
  addSchoolGradesClass,
  updateSchoolGradesClass,
  deleteSchoolGradesClass,
} from '../services/schoolGradesClassesService.js'


export async function getSchoolGradesClasses(req, res) {
  try {
    const data = await getAllSchoolGradesClasses()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getSchoolGradesClass(req, res) {
  try {
    const data = await getSchoolGradesClassById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createSchoolGradesClass(req, res) {
  try {
    const data = await addSchoolGradesClass(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editSchoolGradesClass(req, res) {
  try {
    const data = await updateSchoolGradesClass(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeSchoolGradesClass(req, res) {
  try {
    await deleteSchoolGradesClass(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
