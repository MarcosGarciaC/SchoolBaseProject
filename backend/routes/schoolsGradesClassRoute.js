// routes/schoolGradesClass.js
import express from 'express';
import { getAllSchoolGradesClasses, getSchoolGradesClassById, addSchoolGradesClass, updateSchoolGradesClass, deleteSchoolGradesClass } from '../services/schoolGradesClassesService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const data = await getAllSchoolGradesClasses();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const data = await getSchoolGradesClassById(req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = await addSchoolGradesClass(req.body);
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const data = await updateSchoolGradesClass(req.params.id, req.body);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteSchoolGradesClass(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;