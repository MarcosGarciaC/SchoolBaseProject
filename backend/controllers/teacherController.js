import {
  getAllTeachers,
  getTeacherById,
  addTeacher,
  updateTeacher,
  deleteTeacher,
  getTeachersReport,
  getTeachersReportById,
  getTeacherClasses,
  countTeacher,
  getAllTeachersWithRelations,
  getTeacherWithRelationsById,
  assignTeacherToSchoolLevel,
  removeTeacherFromSchoolLevel,
  assignTeacherToClass,
  removeTeacherFromClass,
  getAvailableSchoolLevels,
  getAvailableClasses,
  getTeachersForSelector,
  ChangeStatusTeacher,
  getTeacherCompleteInfo,
} from '../services/teachersServices.js'

// Importar supabase para usar en getTeacherClassesByUserId
import supabase from '../config/db.js'

export async function getTeachers(req, res) {
  try {
    const data = await getAllTeachers()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getTeacher(req, res) {
  try {
    const data = await getTeacherById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function createTeacher(req, res) {
  try {
    const teacherData = req.body; // first_name, last_name, email, etc.
    const file = req.file; // la imagen enviada desde frontend

    const data = await addTeacher(teacherData, file);

    res.status(201).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

export async function editTeacher(req, res) {
  try {
    const { id } = req.params;
    const data = await updateTeacher(id, req.body, req.file);
    res.status(200).json({ success: true, data });  // Send response with data
  } catch (error) {
    console.error('editTeacher error:', error);
    res.status(500).json({ error: error.message });
  }
}
export async function removeTeacher(req, res) {
  try {
    await deleteTeacher(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Controlador para el reporte de maestros
export async function getReportTeachers(req, res) {
  try {
    const data = await getTeachersReport()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Controlador para obtener el reporte del maestro guía de un school_level específico
export async function getReportTeacherById(req, res) {
  try {
    const { schoolLevelId } = req.params
    const data = await getTeachersReportById(schoolLevelId)
    if (!data) {
      return res.status(404).json({ error: 'Teacher report not found for the given schoolLevelId' })
    }
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getTeacherClassesByUserId(req, res) {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Primero, obtener el teacherId desde el userId
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('teacherid')
      .eq('userid', userId)
      .single();

    if (userError || !userData) {
      return res.status(404).json({ error: 'User not found or not a teacher' });
    }

    const teacherId = userData.teacherid;
    
    if (!teacherId) {
      return res.status(400).json({ error: 'User is not associated with a teacher' });
    }

    // Obtener las clases del profesor - usar la función del servicio
    const classes = await getTeacherClasses(teacherId);
    res.json({ classes });
    
  } catch (error) {
    console.error('Error in getTeacherClassesByUserId:', error);
    res.status(500).json({ error: error.message });
  }
}

export async function countTeacherController(req, res) {
  try {
    const result = await countTeacher();

    return res.status(200).json({
      success: true,
      message: "Conteo de maestros por género obtenido correctamente.",
      data: result
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error al obtener el conteo de maestros por género.",
      error: error.message
    });
  }
}

// --- NUEVOS CONTROLADORES EXPUESTOS ---
export async function getAllTeachersWithRelationsController(req, res) {
  try {
    const data = await getAllTeachersWithRelations()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getTeacherWithRelationsByIdController(req, res) {
  try {
    const { id } = req.params
    const data = await getTeacherWithRelationsById(id)
    if (!data) return res.status(404).json({ error: 'Teacher not found' })
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function assignTeacherToSchoolLevelController(req, res) {
  try {
    const { teacherId, schoolLevelId } = req.body
    if (!teacherId || !schoolLevelId) return res.status(400).json({ error: 'teacherId and schoolLevelId are required' })
    const data = await assignTeacherToSchoolLevel(teacherId, schoolLevelId)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function removeTeacherFromSchoolLevelController(req, res) {
  try {
    const { schoolLevelId } = req.params
    if (!schoolLevelId) return res.status(400).json({ error: 'schoolLevelId is required' })
    const data = await removeTeacherFromSchoolLevel(schoolLevelId)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function assignTeacherToClassController(req, res) {
  try {
    const { teacherId, levelClassesId } = req.body
    if (!teacherId || !levelClassesId) return res.status(400).json({ error: 'teacherId and levelClassesId are required' })
    const data = await assignTeacherToClass(teacherId, levelClassesId)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function removeTeacherFromClassController(req, res) {
  try {
    const { teacherClassesId } = req.params
    if (!teacherClassesId) return res.status(400).json({ error: 'teacherClassesId is required' })
    const data = await removeTeacherFromClass(teacherClassesId)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getAvailableSchoolLevelsController(req, res) {
  try {
    const data = await getAvailableSchoolLevels()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getAvailableClassesController(req, res) {
  try {
    const data = await getAvailableClasses()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getTeachersForSelectorController(req, res) {
  try {
    const data = await getTeachersForSelector()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const changeTeacherStatusController = async (req, res) => {
  const { teacherid } = req.params;

  try {
    const result = await ChangeStatusTeacher(teacherid);

    if (!result.success) {
      // Si el teacher no se encontró
      if (result.message.includes("no encontrado")) {
        return res.status(404).json({ message: result.message });
      }
      // Otro error
      return res.status(400).json({ message: result.message });
    }

    // Éxito
    res.json({
      message: result.message,
      newStatus: result.newStatus,
    });

  } catch (error) {
    console.error("Error completo en changeTeacherStatusController:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};


// --- CONTROLADOR PARA OBTENER INFORMACIÓN COMPLETA DEL MAESTRO (ESTRUCTURADA) ---
export async function getTeacherCompleteInfoController(req, res) {
  try {
    const { id } = req.params
    
    if (!id) {
      return res.status(400).json({ 
        success: false,
        message: 'Teacher ID is required' 
      })
    }

    const data = await getTeacherCompleteInfo(id)

    if (!data) {
      return res.status(404).json({ 
        success: false,
        message: 'Teacher not found' 
      })
    }

    res.json({
      success: true,
      message: 'Datos completos del maestro obtenidos correctamente',
      data: data
    })

  } catch (error) {
    console.error('Error in getTeacherCompleteInfoController:', error)
    res.status(500).json({ 
      success: false,
      message: 'Error al obtener los datos del maestro',
      error: error.message 
    })
  }
}