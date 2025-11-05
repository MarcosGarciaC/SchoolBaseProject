
import {
  getAllStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
  getStudentsWithAcademicDataAndTutor,
 getStudentTuitionAndGradesById,
 getAllStudentsTuitionAndGrades,
 getLastTuitionAndPaymentsByStudentId
} from '../services/studentsService.js'
//

export async function getStudents(req, res) {
  try {
    const data = await getAllStudents()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function getStudent(req, res) {
  try {
    const data = await getStudentById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createStudent(req, res) {
  try {
    const file = req.file; // multer guarda el archivo aquí
    const data = await addStudent(req.body, file);
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}


export async function editStudent(req, res) {
  try {
    const file = req.file;
    const data = await updateStudent(req.params.id, req.body, file);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}


export async function removeStudent(req, res) {
  try {
    await deleteStudent(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getAllStudentsReport(req, res) {
  try {
    const data = await getStudentsWithAcademicDataAndTutor();
    if (!data || data.length === 0) {
      // Opcional: Devolver un array vacío o un mensaje específico si no hay estudiantes
      return res.status(200).json([]); // O res.status(404).json({ error: 'No students found for the report' });
    }
    res.json(data);
  } catch (error) {
    console.error("Error in getAllStudentsReport controller:", error);
    res.status(500).json({ message: 'Error fetching students report', error: error.message });
  }
}

export async function getStudentTuitionAndGradesByIdController(req, res) {
  try {
    const { id } = req.params;

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar un ID de estudiante válido.'
      });
    }

    const tuitionData = await getStudentTuitionAndGradesById(id);

    if (!tuitionData?.length) {
      return res.status(404).json({
        success: false,
        message: 'No se encontró información académica para este estudiante.'
      });
    }

    return res
      .status(200)
      .setHeader('Content-Type', 'application/json')
     .send(JSON.stringify({
      success: true,
     message: 'Datos académicos obtenidos correctamente.',
     data: tuitionData[0]
    },null , 2));

  } catch (error) {
    console.error('Error en getStudentTuitionAndGradesByIdController:', error);
    return res.status(500).json({
      success: false,
      message: 'Ocurrió un error al obtener los datos del estudiante.',
      error: error.message
    });
  }
}

export async function getAllStudentsTuitionAndGradesController(req, res) {
  try {
    const data = await getAllStudentsTuitionAndGrades();
    if (!data.length) {
      return res.status(200).json([]); 
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getLastTuitionAndPayments(req, res) {
  try {
    const { studentid } = req.params;

    const result = await getLastTuitionAndPaymentsByStudentId(Number(studentid));

    if (result.error) {
      return res.status(404).json({ message: result.error });
    }

    res.status(200).json(result);
  } catch (err) {
    console.error('Error en el controlador:', err.message);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}