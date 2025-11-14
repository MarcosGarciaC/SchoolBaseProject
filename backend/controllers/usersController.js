import {
  addUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserByName,
} from '../services/usersService.js';

import bcrypt from "bcryptjs";
import { processPassword } from '../services/cryptoService.js';

export async function createUser(req, res) {
  try {
    const { user_name, password, user_type } = req.body;

    if (!user_name || !password || !user_type) {
      return res.status(400).json({ error: "Faltan campos requeridos" });
    }

    const { final_encrypted } = processPassword(password);

    const newUser = await addUser({
      user_name,
      password: final_encrypted,
      user_type
    });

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

export async function loginByNameAndPassword(req, res) {
  try {
    const { user_name, password } = req.body;

    if (!user_name || !password) {
      return res.status(400).json({ error: "user_name y password son requeridos" });
    }

    const user = await getUserByName(user_name);
    if (!user) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    // Solo compara la contraseña plana con el hash guardado
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    return res.status(200).json({
      userid: user.userid,
      user_name: user.user_name,
      user_type: user.user_type,
    });

  } catch (err) {
    console.error("loginByNameAndPassword error:", err.message);
    return res.status(500).json({ error: "Error interno en el login" });
  }
}