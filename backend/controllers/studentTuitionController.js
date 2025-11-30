
import {
  getAllStudentTuitions,
  getAllDebtorStudentTuitions,
  getStudentTuitionById,
  addStudentTuition,
  updateStudentTuition,
  deleteStudentTuition,
  getStudentsWithGrades,
  getStudentsWithAcademicGrades,
  getStudentsWithDiscounts,
  getStudentWithDiscountsById,
  getStudentPaymentsReport,
  addStudentTuitionByLevel
} from '../services/studentTuitionsService.js'

// controllers/studentPaymentsController.js

export async function fetchStudentPaymentsReport(req, res) {
  try {
    const result = await getStudentPaymentsReport();
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function getStudentTuitions(req, res) {
  try {
    const data = await getAllStudentTuitions()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getDebtorStudentTuitions(req, res) {
  try {
    const data = await getAllDebtorStudentTuitions()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getStudentTuition(req, res) {
  try {
    const data = await getStudentTuitionById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function createStudentTuition(req, res) {
  try {
    const data = await addStudentTuition(req.body)
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function editStudentTuition(req, res) {
  try {
    const data = await updateStudentTuition(req.params.id, req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


export async function removeStudentTuition(req, res) {
  try {
    await deleteStudentTuition(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getAllStudentsWithGrades(req, res) {
  try {
    const data = await getStudentsWithGrades();
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'No students with grades found' });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students with grades', error: error.message });
  }
}

export async function getAllStudentsWithAcademicGrades(req, res) {
  try {
    const data = await getStudentsWithAcademicGrades();
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'No students with academic grades found' });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students with academic grades', error: error.message });
  }
}
export async function getAllStudentsWithDiscounts(req, res) {
  try {
    const data = await getStudentsWithDiscounts();
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'No students with discounts found' });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students with discounts', error: error.message });
  }
} 

export async function getStudentWithDiscountsByIdController(req, res) {
  try {
    const { id } = req.params;
    const data = await getStudentWithDiscountsById(id);

    if (!data) {
      return res.status(404).json({ error: 'Student with discounts not found' });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching student with discounts by ID',
      error: error.message
    });
  }
}


export async function createStudentTuitionByLevel(req, res) {
  try {
    const { studentid, level, tuition_date } = req.body;

    // Validaciones básicas
    if (!studentid || !level || !tuition_date) {
      return res.status(400).json({
        success: false,
        message: "Faltan datos requeridos: studentid, level, tuition_date",
      });
    }

    const result = await addStudentTuitionByLevel(studentid, level, tuition_date);

    return res.status(201).json({
      success: true,
      message: result.message,
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message,
    });
  }
}