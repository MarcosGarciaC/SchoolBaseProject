import express from 'express';
import {
  createUser,
  getUsers,
  getUser,
  editUser,
  removeUser,
} from '../controllers/usersController.js';

const router = express.Router();


router.post('/', createUser);     // POST /users
router.get('/', getUsers);        // GET /users
router.get('/:id', getUser);      // GET /users/:id
router.put('/:id', editUser);     // PUT /users/:id
router.delete('/:id', removeUser);// DELETE /users/:id

export default router;
