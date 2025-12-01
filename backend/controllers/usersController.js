import {
  addUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserByName,
  loginAdmin,
  loginTeacher,
  loginStudent,
  getUserByUsername,
  GetUserIdAndUsername,
} from '../services/usersService.js';

import bcrypt from "bcryptjs";

// CRUD Functions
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

// LOGIN FUNCTIONS ESPECÍFICAS POR TIPO DE USUARIO

// Login para Admin - Modificado para seguridad
export async function loginAdminController(req, res) {
  try {
    const { user_name, password } = req.body;

    if (!user_name || !password) {
      return res.status(400).json({ error: "Usuario y contraseña son requeridos" });
    }

    const user = await loginAdmin(user_name, password);
    
    if (!user) {
      return res.status(401).json({ 
        error: "Credenciales inválidas para admin",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'admin'
        }
      });
    }

    if (!user.password) {
      return res.status(401).json({ 
        error: "Credenciales inválidas - contraseña no configurada",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'admin'
        }
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ 
        error: "Credenciales inválidas",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'admin'
        }
      });
    }

    // Login exitoso
    const adminData = {
      userid: user.userid,
      user_name: user.user_name,
      user_type: user.user_type
    };

    return res.status(200).json({
      success: true,
      user: adminData,
      message: "Login de admin exitoso",
      security: {
        resetAttempts: true,
        user_name,
        user_type: 'admin'
      }
    });

  } catch (err) {
    console.error("loginAdminController error:", err.message);
    return res.status(500).json({ error: "Error interno en el login de admin" });
  }
}

// Login para Teacher - Modificado para seguridad
export async function loginTeacherController(req, res) {
  try {
    const { user_name, password } = req.body;

    if (!user_name || !password) {
      return res.status(400).json({ error: "Usuario y contraseña son requeridos" });
    }

    const user = await loginTeacher(user_name, password);
    
    if (!user) {
      return res.status(401).json({ 
        error: "Credenciales inválidas para profesor",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'teacher'
        }
      });
    }

    // VALIDACIÓN: Si el usuario está inactivo
    if (user.inactive) {
      return res.status(403).json({ 
        error: user.message || "El profesor se encuentra inactivo en el sistema",
        inactive: true,
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'teacher'
        }
      });
    }

    if (!user.password) {
      return res.status(401).json({ 
        error: "Credenciales inválidas - contraseña no configurada",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'teacher'
        }
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ 
        error: "Credenciales inválidas",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'teacher'
        }
      });
    }

    // Verificar que el usuario tenga un teacher asociado
    if (!user.teacherid || !user.teachers) {
      return res.status(401).json({ 
        error: "Usuario no tiene un maestro asociado",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'teacher'
        }
      });
    }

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
      identification_card: teacher.identification_card,
      status: teacher.status,
      user_type: user.user_type
    };

    return res.status(200).json({
      success: true,
      user: teacherData,
      message: "Login de profesor exitoso",
      security: {
        resetAttempts: true,
        user_name,
        user_type: 'teacher'
      }
    });

  } catch (err) {
    console.error("loginTeacherController error:", err.message);
    return res.status(500).json({ error: "Error interno en el login de profesor" });
  }
}

// En loginStudentController - Agregar logs para debug
export async function loginStudentController(req, res) {
  try {
    const { user_name, password } = req.body;

    if (!user_name || !password) {
      return res.status(400).json({ error: "Usuario y contraseña son requeridos" });
    }

    console.log(`Intentando login para estudiante: ${user_name}`);
    
    const user = await loginStudent(user_name, password);
    
    if (!user) {
      console.log(`Usuario ${user_name} no encontrado`);
      return res.status(401).json({ 
        error: "Credenciales inválidas para estudiante",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'student'
        }
      });
    }

    // VERIFICACIÓN: Solo es inactive si user.inactive es true
    if (user.inactive === true) {
      console.log(`Estudiante ${user_name} marcado como INACTIVO:`, user.message);
      console.log('Datos del estudiante:', user.studentData);
      
      return res.status(403).json({ 
        error: user.message || "El estudiante se encuentra inactivo en el sistema",
        inactive: true,
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'student'
        }
      });
    }

    console.log(`Estudiante ${user_name} validado como ACTIVO`);

    if (!user.password) {
      console.log(`Estudiante ${user_name} sin contraseña configurada`);
      return res.status(401).json({ 
        error: "Credenciales inválidas - contraseña no configurada",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'student'
        }
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      console.log(`Contraseña incorrecta para estudiante ${user_name}`);
      return res.status(401).json({ 
        error: "Credenciales inválidas",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'student'
        }
      });
    }

    // Verificar que el usuario tenga un student asociado
    if (!user.studentID || !user.students) {
      console.log(`Estudiante ${user_name} sin datos asociados`);
      return res.status(401).json({ 
        error: "Usuario no tiene un estudiante asociado",
        security: {
          failedAttempt: true,
          user_name,
          user_type: 'student'
        }
      });
    }

    const student = user.students;
    const tutor = user.tutor;
    
    console.log(`Login exitoso para estudiante: ${user_name}, ID: ${student.studentid}, Status: ${student.status}`);
    
    // Crear nombre completo del estudiante
    const fullName = [
      student.first_name,
      student.middle_name,
      student.last_name,
      student.second_last_name
    ]
      .filter(Boolean)
      .map(n => n.trim())
      .join(' ');

    const studentData = {
      userid: user.userid,
      studentid: student.studentid,
      user_name: user.user_name,
      name: fullName,
      gender: student.gender,
      birth_date: student.birth_date,
      home_address: student.home_address,
      phone_number: student.phone_number,
      photo: student.photo,
      status: student.status, // Incluir status en la respuesta para debug
      code_MINED: student.code_MINED,
      user_type: user.user_type
    };

    // Agregar información del tutor si existe
    if (tutor) {
      const tutorFullName = [
        tutor.first_name,
        tutor.middle_name,
        tutor.last_name,
        tutor.second_last_name
      ]
        .filter(Boolean)
        .map(n => n.trim())
        .join(' ');

      studentData.tutor = {
        tutorid: tutor.tutorid,
        name: tutorFullName,
        profession: tutor.profession,
        relationship: tutor.relationship,
        email: tutor.email_address,
        phone_number: tutor.phone_number,
        work_place: tutor.work_place
      };
    }

    return res.status(200).json({
      success: true,
      user: studentData,
      message: "Login de estudiante exitoso",
      security: {
        resetAttempts: true,
        user_name,
        user_type: 'student'
      }
    });

  } catch (err) {
    console.error("loginStudentController error:", err.message);
    console.error("Stack trace:", err.stack);
    return res.status(500).json({ error: "Error interno en el login de estudiante" });
  }
}

// Función de login genérica (mantener para compatibilidad)
export async function loginUser(req, res) {
  try {
    const { user_name, password } = req.body;

    if (!user_name || !password) {
      return res.status(400).json({ error: "Usuario y contraseña son requeridos" });
    }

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

// Función de login simple (mantener para compatibilidad)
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
      teacherid: user.teacherid
    });
  } catch (err) {
    console.error("loginByNameAndPassword error:", err.message);
    return res.status(500).json({ error: "Error interno en el login" });
  }
}

// Controller
export async function getUsersWithStudent(req, res) {
  try {
    const users = await GetUserIdAndUsername();

    if (!users || users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No se encontraron usuarios con studentID.'
      });
    }

    return res.status(200).json({
      success: true,
      total: users.length,
      data: users
    });
  } catch (error) {
    console.error('Error en getUsersWithStudent:', error);
    return res.status(500).json({
      success: false,
      message: 'Error obteniendo usuarios con studentID.',
      detail: error.message
    });
  }
}