
import {
  getAllStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
  getStudentsWithAcademicDataAndTutor,
 getStudentTuitionAndGradesById,
 getAllStudentsTuitionAndGrades,
 getLastTuitionAndPaymentsByStudentId,
 getStudentsByClassId,
 getGenderCountByClassId,
 getStudentsGenderCount,
 getStudentsWithTuitionAndLevelInfo,
  addNewStudentComplete,
  updateStudentCompleteById,
  getStudentCompleteById,
  ChangeStatusStudent,
  getFullStudentData
} from '../services/studentsService.js'

export async function getStudentFullDataController(req, res) {
  try {
    const { id } = req.params;
    const studentId = parseInt(id);

    if (!studentId || isNaN(studentId)) {
      return res.status(400).json({
        success: false,
        error: true,
        message: 'ID de estudiante inválido'
      });
    }

    const studentData = await getFullStudentData(studentId);

    // Si hay error en los datos (estudiante no encontrado)
    if (studentData.error) {
      return res.status(404).json({
        success: false,
        ...studentData
      });
    }

    res.json({
      success: true,
      message: 'Datos completos del estudiante obtenidos correctamente',
      data: studentData
    });
  } catch (error) {
    console.error('Error en getStudentFullDataController:', error);
    res.status(500).json({
      success: false,
      error: true,
      message: 'Error interno del servidor al obtener datos del estudiante',
      error: error.message
    });
  }
}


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

// ✅ Nuevo controlador para obtener estudiantes por clase
export async function getStudentsByClassIdController(req, res) {
  try {
    const { classid } = req.params;

    // Validar que el ID se haya proporcionado y sea numérico
    if (!classid || isNaN(Number(classid))) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar un ID de clase válido.'
      });
    }

    // Llamar al servicio
    const classData = await getStudentsByClassId(Number(classid));

    // Si no se encontró la clase o no hay estudiantes
    if (!classData || classData.error) {
      return res.status(404).json({
        success: false,
        message: classData?.error || 'No se encontraron datos para esta clase.'
      });
    }

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      message: 'Estudiantes obtenidos correctamente.',
      class: classData.class,
      total_students: classData.total_students,
      students: classData.students
    });

  } catch (error) {
    console.error('Error en getStudentsByClassIdController:', error);
    return res.status(500).json({
      success: false,
      message: 'Ocurrió un error al obtener los estudiantes de la clase.',
      error: error.message
    });
  }
}

// 📌 Obtener cantidad de estudiantes por género e información de clase
export async function getGenderCountByClassIdController(req, res) {
  try {
    const { classid } = req.params;

    // Validar ID recibido
    if (!classid || isNaN(Number(classid))) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar un ID de clase válido.'
      });
    }

    // Llamar al servicio
    const result = await getGenderCountByClassId(Number(classid));

    // Si el servicio devuelve error
    if (!result || result.error) {
      return res.status(404).json({
        success: false,
        message: result?.error || 'No se encontró información para esta clase.'
      });
    }

    // Respuesta OK
    return res.status(200).json({
      success: true,
      message: 'Datos obtenidos correctamente.',
      class: result.class,
      gender_count: result.counts
    });

  } catch (error) {
    console.error('Error en getGenderCountByClassIdController:', error);
    return res.status(500).json({
      success: false,
      message: 'Ocurrió un error al obtener los datos de la clase.',
      error: error.message
    });
  }
}

export async function getStudentsGenderCountController(req, res) {
  try {
    const result = await getStudentsGenderCount();

    return res.status(200).json({
      success: true,
      message: "Conteo de estudiantes por género obtenido correctamente.",
      data: result
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error al obtener el conteo de estudiantes por género.",
      error: error.message
    });
  }
}

/**
 * Controlador: Obtiene todos los estudiantes con su matrícula más reciente,
 * grado, nivel escolar y pago mensual (equivalente a la consulta SQL grande).
 */
export async function getStudentsWithTuitionAndLevelInfoController(req, res) {
  try {
    const data = await getStudentsWithTuitionAndLevelInfo();

    if (!data || data.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No hay estudiantes registrados.',
        data: []
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Datos de estudiantes con información de matrícula obtenidos correctamente.',
      count: data.length,
      data
    });

  } catch (error) {
    console.error('Error en getStudentsWithTuitionAndLevelInfoController:', error);
    return res.status(500).json({
      success: false,
      message: 'Ocurrió un error al obtener la información de los estudiantes.',
      error: error.message
    });
  }
}

export async function createCompleteStudent(req, res) {
  try {
    const { student: studentStr, tutors: tutorsStr, academicData: academicDataStr, tuitionData: tuitionDataStr, user: userStr } = req.body;
    const student = JSON.parse(studentStr);
    const tutors = tutorsStr ? JSON.parse(tutorsStr) : [];
    const academicData = JSON.parse(academicDataStr);
    const tuitionData = JSON.parse(tuitionDataStr);
    const user = userStr ? JSON.parse(userStr) : null;
    const file = req.file;
    const data = await addNewStudentComplete({ student, file, tutors, academicData, tuitionData, user });
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

////nuevo controller
export const updateStudentCompleteController = async (req, res) => {
  try {
    const studentId = req.params.id;

    // Datos enviados desde el frontend
    const {
      student,
      tutors,
      academicData,
      tuitionData,
      user
    } = req.body;

    // Archivo (foto)
    const file = req.file || null;

    const result = await updateStudentCompleteById(studentId, {
      student,
      tutors,
      academicData,
      tuitionData,
      user,
      file
    });

    return res.status(200).json({
      success: true,
      message: "Estudiante actualizado correctamente",
      data: result
    });

  } catch (error) {
    console.error("❌ Error en updateStudentCompleteController:", error);

    return res.status(500).json({
      success: false,
      message: "Error actualizando el estudiante",
      error: error.message
    });
  }
};

// nuevo contronller 
export const fetchStudentCompleteController = async (req, res) => {
  const studentId = req.params.id;
  try {
    const result = await getStudentCompleteById(studentId);
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error("❌ Error en fetchStudentCompleteController:", err);
    return res.status(500).json({
      success: false,
      message: "Error obteniendo la información completa del estudiante",
      error: err.message
    });
  }
};

export async function ChangeStatusStudentController(req, res) {
  const { studentid } = req.params; 

  const result = await ChangeStatusStudent(studentid);

  if (!result.success) {
    return res.status(400).json(result);
  }

  return res.status(200).json(result);
}