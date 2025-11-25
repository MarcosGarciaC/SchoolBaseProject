import express from 'express';
import {
  createUser,
  getUsers,
  getUser,
  editUser,
  removeUser,
 loginByNameAndPassword,
 loginTeacher,    
  loginUser  
} from '../controllers/usersController.js';

const router = express.Router();


router.post('/login', loginByNameAndPassword);
router.post('/login-user', loginUser);        
router.post('/teachers/login', loginTeacher);

// CRUD genérico
router.post('/', createUser);
router.get('/', getUsers);
router.get('/:id', getUser);      
router.put('/:id', editUser);
router.delete('/:id', removeUser);


export default router;
