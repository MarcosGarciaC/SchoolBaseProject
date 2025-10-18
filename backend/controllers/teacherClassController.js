import {
  getAllTeacherClasses,
  getTeacherClassById,
  addTeacherClass,
  updateTeacherClass,
  deleteTeacherClass,
  getAllTeachersWithClasses,
  getTeacherWithClassesById 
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
