import {
  addUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../services/usersService.js';


export async function createUser(req, res) {
  try {
    const { user_name, password, user_type } = req.body;

    if (!user_name || !password || !user_type) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    const newUser = await addUser({ user_name, password, user_type });
    res.status(201).json(newUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


export async function getUsers(req, res) {
  try {
    const users = await getAllUsers();
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


export async function getUser(req, res) {
  try {
    const { id } = req.params;
    const user = await getUserById(id);

    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


export async function editUser(req, res) {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = await updateUser(id, updates);
    if (!updated) return res.status(404).json({ error: 'Usuario no encontrado' });

    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


export async function removeUser(req, res) {
  try {
    const { id } = req.params;

    const success = await deleteUser(id);
    if (!success) return res.status(404).json({ error: 'Usuario no encontrado' });

    res.status(204).send(); 
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
