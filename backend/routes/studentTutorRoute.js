// routes/studentTutor.js
import express from 'express';
import { getAllStudentTutors, getStudentTutorById, addStudentTutor, updateStudentTutor, deleteStudentTutor } from '../services/studentsTutorsService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const data = await getAllStudentTutors();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const data = await getStudentTutorById(req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = await addStudentTutor(req.body);
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const data = await updateStudentTutor(req.params.id, req.body);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteStudentTutor(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;