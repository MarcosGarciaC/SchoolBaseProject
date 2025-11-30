import express from 'express';
import {
  createUser,
  getUsers,
  getUser,
  editUser,
  removeUser,
  loginByNameAndPassword,
  loginUser,
  loginAdminController,
  loginTeacherController,
  loginStudentController,
  getUsersWithStudent
} from '../controllers/usersController.js';

const router = express.Router();

// RUTAS DE LOGIN ESPECÍFICAS POR TIPO DE USUARIO
router.post('/login/admin', loginAdminController);
router.post('/login/teacher', loginTeacherController);
router.post('/login/student', loginStudentController);

// Rutas de login genéricas (mantener para compatibilidad)
router.post('/login', loginByNameAndPassword);
router.post('/login-user', loginUser);

router.get('/with-student', getUsersWithStudent);
// CRUD genérico de usuarios
router.post('/', createUser);
router.get('/', getUsers);
router.get('/:id', getUser);      
router.put('/:id', editUser);
router.delete('/:id', removeUser);
///


export default router;