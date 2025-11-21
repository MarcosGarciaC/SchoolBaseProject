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
    const { user_name, password, user_type, studentID, teacherid } = req.body;

    if (!user_name || !password || !user_type) {
      return res.status(400).json({ error: "Faltan campos requeridos" });
    }

    const newUser = await addUser({
      user_name,
      password,
      user_type,
      studentID: studentID || null,
      teacherid: teacherid || null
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

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    return res.status(200).json({
      userid: user.userid,
      user_name: user.user_name,
      user_type: user.user_type,
      studentID: user.studentID,
      teacherid: user.teacherid,
      user_type: user.user_type
    });

    

  } catch (err) {
    console.error("loginByNameAndPassword error:", err.message);
    return res.status(500).json({ error: "Error interno en el login" });
  }
}

// Ya lo de abajo ni lo ocupé pero me da miedito borrarlo por miedo a errores. Att. Roberto

export async function loginTeacher(req, res) {
  try {
    const { user_name, password } = req.body;

    if (!user_name || !password) {
      return res.status(400).json({ error: "Usuario y contraseña son requeridos" });
    }

    // Buscar usuario por nombre de usuario y tipo teacher
    const user = await getUserByUsernameAndType(user_name, 'teacher');
    
    if (!user) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    // Verificar si el usuario tiene contraseña configurada
    if (!user.password) {
      return res.status(401).json({ error: "Credenciales inválidas - contraseña no configurada" });
    }

    // Comparar la contraseña proporcionada con el hash guardado
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    // Verificar que el usuario tenga un teacher asociado
    if (!user.teacherid || !user.teachers) {
      return res.status(401).json({ error: "Usuario no tiene un maestro asociado" });
    }

    // Login exitoso - preparar datos del maestro
    const teacher = user.teachers;
    
    // Crear nombre completo del maestro
    const fullName = [
      teacher.first_name,
      teacher.middle_name,
      teacher.last_name,
      teacher.second_last_name
    ]
      .filter(Boolean)
      .map(n => n.trim())
      .join(' ');

    const teacherData = {
      userid: user.userid,
      teacherid: teacher.teacherid,
      user_name: user.user_name,
      name: fullName,
      email: teacher.email_address,
      major: teacher.major,
      phone_number: teacher.phone_number,
      photo: teacher.photo,
      user_type: user.user_type
    };

    return res.status(200).json({
      success: true,
      teacher: teacherData,
      message: "Login exitoso"
    });

  } catch (err) {
    console.error("loginTeacher error:", err.message);
    return res.status(500).json({ error: "Error interno en el login" });
  }
}

export async function loginUser(req, res) {
  try {
    const { user_name, password } = req.body;

    if (!user_name || !password) {
      return res.status(400).json({ error: "Usuario y contraseña son requeridos" });
    }

    // Buscar usuario por nombre de usuario
    const user = await getUserByUsername(user_name);
    
    if (!user) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    if (!user.password) {
      return res.status(401).json({ error: "Credenciales inválidas - contraseña no configurada" });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    // Preparar respuesta según el tipo de usuario
    let userData = {};
    
    if (user.user_type === 'teacher' && user.teachers) {
      const teacher = user.teachers;
      const fullName = [
        teacher.first_name,
        teacher.middle_name,
        teacher.last_name,
        teacher.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      userData = {
        userid: user.userid,
        teacherid: teacher.teacherid,
        user_name: user.user_name,
        name: fullName,
        email: teacher.email_address,
        major: teacher.major,
        phone_number: teacher.phone_number,
        photo: teacher.photo,
        user_type: user.user_type
      };
    } else if (user.user_type === 'student' && user.students) {
      const student = user.students;
      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      userData = {
        userid: user.userid,
        studentid: student.studentid,
        user_name: user.user_name,
        name: fullName,
        gender: student.gender,
        user_type: user.user_type
      };
    } else if (user.user_type === 'admin') {
      userData = {
        userid: user.userid,
        user_name: user.user_name,
        user_type: user.user_type
      };
    } else {
      return res.status(401).json({ error: "Tipo de usuario no válido" });
    }

    return res.status(200).json({
      success: true,
      user: userData,
      message: "Login exitoso"
    });

  } catch (err) {
    console.error("loginUser error:", err.message);
    return res.status(500).json({ error: "Error interno en el login" });
  }
}