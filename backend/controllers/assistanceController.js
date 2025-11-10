// controllers/assistanceController.js
import {
  getAllAssistances,
  getAssistanceById,
  addAssistance,
  updateAssistance,
  deleteAssistance,
  getAssistancesWithDetails,
  getAssistancesWithDetailsByDate,
  getAssistancesWithDetailsByStudent,
  getAssistancesWithDetailsByClassName,
  getAssistancesWithDetailsByStudentAndClass
} from '../services/assistancesService.js'

// Obtener todas las asistencias
export async function getAssistances(req, res) {
  try {
    const data = await getAllAssistances()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Obtener asistencia por ID
export async function getAssistance(req, res) {
  try {
    const data = await getAssistanceById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Crear asistencia
export async function createAssistance(req, res) {
  try {
    const data = await addAssistance(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Editar asistencia
export async function editAssistance(req, res) {
  try {
    const data = await updateAssistance(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Eliminar asistencia
export async function removeAssistance(req, res) {
  try {
    await deleteAssistance(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Obtener reporte detallado de asistencias
export async function getAllAssistancesReport(req, res) {
  try {
    const data = await getAssistancesWithDetails();
    if (!data || data.length === 0) {
      return res.status(200).json([]); // o res.status(404).json({ error: 'No assistances found for the report' });
    }
    res.json(data);
  } catch (error) {
    console.error("Error en getAllAssistancesReport:", error);
    res.status(500).json({ message: 'Error fetching assistances report', error: error.message });
  }
}


export const getAssistancesReportByDate = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: "Debe proporcionar una fecha en formato YYYY-MM-DD" });
    }

    const result = await getAssistancesWithDetailsByDate(date);
    return res.status(200).json(result);

  } catch (error) {
    console.error("Error en getAssistancesReportByDate:", error);
    return res.status(500).json({ error: "Error al obtener el reporte de asistencias." });
  }
};


export async function getAssistancesByStudent(req, res) {
  try {
    const { studentID } = req.params;

    if (!studentID) {
      return res.status(400).json({ error: "El parámetro studentID es obligatorio." });
    }

    const assistances = await getAssistancesWithDetailsByStudent(studentID);

    if (!assistances || assistances.length === 0) {
      return res.status(200).json([]); // Sin resultados, pero sin error
    }

    return res.status(200).json(assistances);
  } catch (error) {
    console.error("Error en getAssistancesByStudent:", error);
    return res.status(500).json({
      error: "Error al obtener asistencias del estudiante",
      details: error.message
    });
  }
}

export async function getAssistancesByClass(req, res) {
  try {
    const { className } = req.params;

    if (!className) {
      return res.status(400).json({ error: "El parámetro className es obligatorio." });
    }

    const assistances = await getAssistancesWithDetailsByClassName(className);

    return res.status(200).json(assistances);
  } catch (error) {
    console.error("Error en getAssistancesByClass:", error);
    return res.status(500).json({
      error: "Error al obtener asistencias por clase",
      details: error.message,
    });
  }
}

export async function getAssistancesByStudentAndClass(req, res) {
  try {
    const { studentid, class_name } = req.params;

    console.log(
      `Iniciando controlador getAssistancesByStudentAndClass con studentid=${studentid} y class_name=${class_name}`
    );

    if (!studentid || !class_name) {
      return res
        .status(400)
        .json({ error: "Se requieren los parámetros studentid y class_name." });
    }

    const data = await getAssistancesWithDetailsByStudentAndClass(studentid, class_name);

    if (!data || data.length === 0) {
      return res.status(200).json([]);
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error("Error en getAssistancesByStudentAndClass:", error);
    return res.status(500).json({
      error: "Ocurrió un error al obtener las asistencias del estudiante en la clase.",
      details: error.message,
    });
  }
}

import { getAssistancesByClassForCurrentYear } from "../services/assistancesService.js";

export async function getAssistancesByClassCurrentYear(req, res) {
  try {
    const { className } = req.params;

    if (!className) {
      return res.status(400).json({ error: "El parámetro className es obligatorio." });
    }

    const assistances = await getAssistancesByClassForCurrentYear(className);

    return res.status(200).json(assistances);
  } catch (error) {
    console.error("Error en getAssistancesByClassCurrentYear:", error);
    return res.status(500).json({
      error: "Error al obtener asistencias por clase y año actual",
      details: error.message,
    });
  }
}
