import {
  getAllStudentsTutors,
  getStudentTutorById,
  addStudentTutor,
  updateStudentTutor,
  deleteStudentTutor,
  getTutorsWithStudents,
  getStudentsByTutorId,
  getTutorsByStudentId // 👈 Nuevo servicio
} from '../services/studentsTutorsService.js' // asegúrate que esté exportado en ese servicio


export async function getStudentsTutors(req, res) {
  try {
    const data = await getAllStudentsTutors()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getStudentTutor(req, res) {
  try {
    const data = await getStudentTutorById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function createStudentTutor(req, res) {
  try {
    const data = await addStudentTutor(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function editStudentTutor(req, res) {
  try {
    const data = await updateStudentTutor(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function removeStudentTutor(req, res) {
  try {
    await deleteStudentTutor(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getAllTutorsWithStudents(req, res) {
  try {
    const data = await getTutorsWithStudents()
    res.json(data)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Error fetching tutors with students', error: error.message })
  }
}

export async function getStudentsForTutor(req, res) {
  try {
    const tutorId = req.params.tutorId
    const data = await getStudentsByTutorId(tutorId)
    if (!data.tutor && data.students.length === 0) {
      return res.status(404).json({ error: 'No students found for this tutor' })
    }
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students for tutor', error: error.message })
  }
}

// 🔹 Nuevo controlador: Obtener tutores por ID de estudiante
export async function getTutorsForStudent(req, res) {
  try {
    const studentId = req.params.studentId
    const tutors = await getTutorsByStudentId(studentId)

    if (!tutors || tutors.length === 0) {
      return res.status(404).json({ message: 'No tutors found for this student' })
    }

    res.json(tutors)
  } catch (error) {
    console.error('Error fetching tutors for student:', error)
    res.status(500).json({ message: 'Error fetching tutors for student', error: error.message })
  }
}
