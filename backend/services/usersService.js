import supabase from '../config/db.js'

const TABLE = 'users'
const PK = 'userid'

export async function addUser(userData) {
  try {
    const toInsert = {
      user_name: userData.user_name,
      user_type: userData.user_type,
      password: userData.password,
      studentID: userData.studentID || null,
      teacherid: userData.teacherid || null
    };

    const { data, error } = await supabase
      .from(TABLE)
      .insert([toInsert])
      .select();

    if (error) throw error;
    return data[0];
  } catch (err) {
    console.error('Error en addUser:', err.message);
    throw err;
  }
}

export async function getAllUsers() {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .order(PK, { ascending: true });

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('Error en getAllUsers:', err.message);
    throw err;
  }
}

export async function getUserById(id) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .eq(PK, id)
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('Error en getUserById:', err.message);
    throw err;
  }
} 

export async function updateUser(id, updates) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .update(updates)
      .eq(PK, id)
      .select();

    if (error) throw error;
    return data[0];
  } catch (err) {
    console.error('Error en updateUser:', err.message);
    throw err;
  }
}

export async function deleteUser(id) {
  try {
    const { error } = await supabase
      .from(TABLE)
      .delete()
      .eq(PK, id);

    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error en deleteUser:', err.message);
    throw err;
  }
}

export async function getUserByName(user_name) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('user_name', user_name)
    .single();

  if (error) throw error;
  return data;
}

// En la función loginStudent - CORREGIR
export async function loginStudent(user_name, password) {
  try {
    // Primero obtenemos el usuario
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select(`
        userid,
        user_name,
        password,
        user_type,
        studentID
      `)
      .eq('user_name', user_name)
      .eq('user_type', 'student')
      .not('studentID', 'is', null)
      .single();

    if (userError) {
      if (userError.code === 'PGRST116') {
        return null;
      }
      throw userError;
    }

    if (!userData) return null;

    // Ahora obtenemos los datos del estudiante
    const { data: studentData, error: studentError } = await supabase
      .from('students')
      .select(`
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        gender,
        birth_date,
        home_address,
        phone_number,
        photo,
        status,
        code_MINED
      `)
      .eq('studentid', userData.studentID)
      .single();

    if (studentError) throw studentError;

    // VERIFICACIÓN IMPORTANTE: La condición estaba invertida
    // Debe verificar si el status es false (inactivo)
    if (studentData.status === false) {
      console.log(`Estudiante ${user_name} está INACTIVO (status: ${studentData.status})`);
      return { 
        inactive: true, 
        message: "El estudiante se encuentra inactivo en el sistema",
        studentData: studentData // Para debug
      };
    }

    console.log(`Estudiante ${user_name} está ACTIVO (status: ${studentData.status})`);

    // Obtenemos los tutores del estudiante
    const { data: tutorRelations, error: tutorError } = await supabase
      .from('student_tutors')
      .select(`
        student_tutorid,
        tutorid
      `)
      .eq('studentid', userData.studentID);

    if (tutorError) throw tutorError;

    let tutorData = null;
    
    // Si hay tutores, obtenemos la información del primer tutor
    if (tutorRelations && tutorRelations.length > 0) {
      const { data: tutorInfo, error: tutorInfoError } = await supabase
        .from('tutors')
        .select(`
          tutorid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          profession,
          identification_card,
          gender,
          work_place,
          relationship,
          home_address,
          email_address,
          phone_number
        `)
        .eq('tutorid', tutorRelations[0].tutorid)
        .single();

      if (!tutorInfoError) {
        tutorData = tutorInfo;
      }
    }

    return {
      ...userData,
      students: studentData,
      tutor: tutorData
    };

  } catch (err) {
    console.error('Error en loginStudent:', err.message);
    throw err;
  }
}

// En la función loginTeacher - CORREGIR similarmente
export async function loginTeacher(user_name, password) {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        userid,
        user_name,
        password,
        user_type,
        teacherid
      `)
      .eq('user_name', user_name)
      .eq('user_type', 'teacher')
      .not('teacherid', 'is', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }

    if (!data) return null;

    // Obtenemos los datos del profesor por separado
    const { data: teacherData, error: teacherError } = await supabase
      .from('teachers')
      .select(`
        teacherid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        gender,
        major,
        email_address,
        phone_number,
        photo,
        identification_card,
        status
      `)
      .eq('teacherid', data.teacherid)
      .single();

    if (teacherError) throw teacherError;

    // VERIFICACIÓN: Solo inactivo si status es false
    if (teacherData.status === false) {
      console.log(`Profesor ${user_name} está INACTIVO (status: ${teacherData.status})`);
      return { 
        inactive: true, 
        message: "El profesor se encuentra inactivo en el sistema",
        teacherData: teacherData
      };
    }

    console.log(`Profesor ${user_name} está ACTIVO (status: ${teacherData.status})`);

    return {
      ...data,
      teachers: teacherData
    };

  } catch (err) {
    console.error('Error en loginTeacher:', err.message);
    throw err;
  }
}

// Login específico para Admin (se mantiene igual)
export async function loginAdmin(user_name, password) {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('user_name', user_name)
      .eq('user_type', 'admin')
      .is('studentID', null)
      .is('teacherid', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }
    return data;
  } catch (err) {
    console.error('Error en loginAdmin:', err.message);
    throw err;
  }
}

// Función genérica corregida
export async function getUserByUsername(user_name) {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        userid,
        user_name,
        password,
        user_type,
        studentID,
        teacherid
      `)
      .eq('user_name', user_name)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }

    if (!data) return null;

    let additionalData = {};

    // Si es teacher, obtenemos datos del profesor
    if (data.user_type === 'teacher' && data.teacherid) {
      const { data: teacherData, error: teacherError } = await supabase
        .from('teachers')
        .select('*')
        .eq('teacherid', data.teacherid)
        .single();

      if (!teacherError) {
        additionalData.teachers = teacherData;
      }
    }

    // Si es student, obtenemos datos del estudiante
    if (data.user_type === 'student' && data.studentID) {
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .select('*')
        .eq('studentid', data.studentID)
        .single();

      if (!studentError) {
        additionalData.students = studentData;
      }
    }

    return {
      ...data,
      ...additionalData
    };

  } catch (err) {
    console.error('Error en getUserByUsername:', err.message);
    throw err;
  }
}

export async function GetUserIdAndUsername() {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        user_name,
        students!inner(
          studentid,
          first_name,
          last_name
        )
      `);

    if (error) {
      throw error;
    }

    // Mapear los datos para devolver un objeto limpio
    return data.map(item => ({
      user_name: item.user_name,
      studentid: item.students.studentid,
      first_name: item.students.first_name,
      last_name: item.students.last_name
    }));
  } catch (error) {
    console.error('Error obteniendo usuarios con studentID:', error);
    throw error;
  }
}

export const loginSecurity = {
  getBlockConfig: () => ({
    initialBlock: 15,    // minutos
    secondBlock: 20,     
    thirdPlusBlock: 30 
  })
};