// controllers/actaController.js
import {
  getAllActas,
  getActaById,
  createActa,
  updateActa,
  deleteActa
} from '../services/actaService.js';

// GET /actas
export async function getAllActasController(req, res) {
  try {
    const actas = await getAllActas();
    res.status(200).json(actas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// GET /actas/:id
export async function getActaByIdController(req, res) {
  try {
    const { id } = req.params;
    const acta = await getActaById(id);
    res.status(200).json(acta);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// POST /actas
export async function createActaController(req, res) {
  try {
    const newActa = req.body;
    const created = await createActa(newActa);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// PUT /actas/:id
export async function updateActaController(req, res) {
  try {
    const { id } = req.params;
    const updates = req.body;
    const updated = await updateActa(id, updates);
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// DELETE /actas/:id
export async function deleteActaController(req, res) {
  try {
    const { id } = req.params;
    const result = await deleteActa(id);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
