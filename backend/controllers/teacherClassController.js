import {
  getAllTeacherClasses,
  getTeacherClassById,
  addTeacherClass,
  updateTeacherClass,
  deleteTeacherClass,
  getAllTeachersWithClasses,
  getTeacherWithClassesById,
  getTeachersWithClassesBySchoolLevel,
  addTeacherWithAssignments
} from '../services/teacherClassesService.js'


export async function getTeacherClasses(req, res) {
  try {
    const data = await getAllTeacherClasses()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getTeacherClass(req, res) {
  try {
    const data = await getTeacherClassById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function createTeacherClass(req, res) {
  try {
    const data = await addTeacherClass(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function editTeacherClass(req, res) {
  try {
    const data = await updateTeacherClass(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function removeTeacherClass(req, res) {
  try {
    await deleteTeacherClass(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

//  Obtener todos los teachers con sus clases
export const getAllTeachersWithClassesController = async (req, res) => {
  try {
    const teachers = await getAllTeachersWithClasses();
    res.status(200).json(teachers);
  } catch (error) {
    console.error('Error fetching teachers with classes:', error.message);
    res.status(500).json({ message: 'Error fetching teachers with classes', error: error.message });
  }
};

//  Obtener un teacher con sus clases por ID
export const getTeacherWithClassesByIdController = async (req, res) => {
  try {
    const teacher = await getTeacherWithClassesById(req.params.id);
    res.status(200).json(teacher);
  } catch (error) {
    console.error('Error fetching teacher with classes by ID:', error.message);
    res.status(500).json({ message: 'Error fetching teacher with classes by ID', error: error.message });
  }
};

// Obtener todos los teachers con sus clases según el school_levelid
export const getTeachersWithClassesBySchoolLevelController = async (req, res) => {
  try {
    const { school_levelid } = req.params;

    if (!school_levelid) {
      return res.status(400).json({ message: 'El parámetro school_levelid es obligatorio.' });
    }

    const teachers = await getTeachersWithClassesBySchoolLevel(parseInt(school_levelid));

    if (!teachers || teachers.length === 0) {
      return res.status(404).json({ message: 'No se encontraron maestros para este nivel escolar.' });
    }

    res.status(200).json(teachers);
  } catch (error) {
    console.error('Error fetching teachers with classes by school level:', error.message);
    res.status(500).json({
      message: 'Error fetching teachers with classes by school level',
      error: error.message,
    });
  }
};

// Crear un nuevo teacher con asignaciones a school_level y level_classes
export const createTeacherWithAssignmentsController = async (req, res) => {
  try {
    const { teacherData, schoolLevelId, levelClassIds } = req.body;

    if (!teacherData) {
      return res.status(400).json({ message: 'Los datos del maestro (teacherData) son obligatorios.' });
    }

    const teacher = await addTeacherWithAssignments(teacherData, schoolLevelId, levelClassIds || []);

    res.status(201).json(teacher);
  } catch (error) {
    console.error('Error creating teacher with assignments:', error.message);
    res.status(500).json({ message: 'Error creating teacher with assignments', error: error.message });
  }
};