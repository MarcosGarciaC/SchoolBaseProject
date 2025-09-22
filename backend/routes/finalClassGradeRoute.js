// routes/finalClassGrade.js
import express from 'express';
import { getAllFinalClassGrades, getFinalClassGradeById, addFinalClassGrade, updateFinalClassGrade, deleteFinalClassGrade } from '../services/finalClassGradeService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const data = await getAllFinalClassGrades();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const data = await getFinalClassGradeById(req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = await addFinalClassGrade(req.body);
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const data = await updateFinalClassGrade(req.params.id, req.body);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteFinalClassGrade(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;