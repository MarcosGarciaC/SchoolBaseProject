import {
  getAllSchoolGradesClasses,
  getSchoolGradesClassById,
  addSchoolGradesClass,
  updateSchoolGradesClass,
  deleteSchoolGradesClass,
  getGradesWithClasses,
  getClassesAndGradesByLevelAndStudent,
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
//nuevo metodo para obtener grados y sus clases
export async function getGradesWithClassesController(req, res) {
  try {
    const grades = await getGradesWithClasses();
    res.status(200).json(grades);
  } catch (error) {
    console.error('Error fetching grades with classes:', error.message);
    res.status(500).json({
      message: 'Error fetching grades with classes',
      error: error.message
    });
  }
}

export async function getClassesAndGradesController(req, res) {
  try {
    const { level_classesid, studentid } = req.params;

    if (!level_classesid || !studentid) {
      return res.status(400).json({
        success: false,
        message: 'Faltan parámetros: level_classesid y studentid son requeridos.'
      });
    }

    const data = await getClassesAndGradesByLevelAndStudent(
      Number(level_classesid),
      Number(studentid)
    );

    if (!data || data.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No se encontraron clases ni calificaciones para este estudiante.',
        data: []
      });
    }

    res.status(200).json({
      success: true,
      message: 'Datos obtenidos correctamente.',
      data
    });
  } catch (error) {
    console.error('Error in getClassesAndGradesController:', error);
    res.status(500).json({
      success: false,
      message: 'Error obteniendo las clases y calificaciones.',
      error: error.message
    });
  }
}