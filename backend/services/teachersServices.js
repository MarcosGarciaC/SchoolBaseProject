
import supabase from '../config/db.js'

const TABLE = 'teachers'
const PK = 'teacherid'
const FOLDER= 'teachers'
const BUCKET = 'ProfileImages'

// --- REPORTE DETALLADO DE MAESTROS Y TAMBIEN OBTIENE SI TIENEN AULAS GUIAS---
export async function getTeachersReport() {
  const { data, error } = await supabase
    .from(TABLE)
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
      identification_card,
      school_levels (
        level,
        grade
      )
    `)
    .order('teacherid', { ascending: true })

  if (error) throw error

  const report = data.map(teacher => {
    // Nombre completo limpio
    const fullName = [
      teacher.first_name,
      teacher.middle_name,
      teacher.last_name,
      teacher.second_last_name
    ]
      .filter(Boolean)
      .map(n => n.trim())
      .join(' ')

    // Obtener los niveles y grados que guía
    const classrooms =
      teacher.school_levels?.map(l => `${l.level} - ${l.grade}`) || []

    return {
      teacherID: teacher.teacherid,
      fullName,
      gender: teacher.gender,
      major: teacher.major,
      email: teacher.email_address?.trim(),
      phoneNumber: teacher.phone_number?.trim(),
      totalGroups: classrooms.length,
      classrooms: classrooms.join(', ')
    }
  })

  return report
}

// --- OBTIENE EL REPORTE DEL MAESTRO QUE GUIA UN school_level específico ---
// Asume que la tabla `school_levels` tiene una columna `school_levelid` y `teacherid`.
export async function getTeachersReportById(schoolLevelId) {
  // obtener la fila de school_levels para ese id
  const { data: levelRow, error: levelError } = await supabase
    .from('school_levels')
    .select('school_levelid, level, grade, teacherid')
    .eq('school_levelid', schoolLevelId)
    .single()

  if (levelError) throw levelError
  if (!levelRow) return null

  const teacherId = levelRow.teacherid
  if (!teacherId) return null

  // reutilizamos la función getTeacherById para obtener datos limpios del maestro
  const teacher = await getTeacherById(teacherId)

  // obtener todos los niveles/grades que ese maestro guía para el conteo y listado
  const { data: teacherLevels, error: levelsError } = await supabase
    .from('school_levels')
    .select('level, grade')
    .eq('teacherid', teacherId)

  if (levelsError) throw levelsError

  const classrooms = (teacherLevels || []).map(l => `${l.level} - ${l.grade}`)

  return {
    teacherID: teacher.teacherid,
    fullName: [
      teacher.first_name,
      teacher.middle_name,
      teacher.last_name,
      teacher.second_last_name
    ].filter(Boolean).join(' '),
    gender: teacher.gender,
    major: teacher.major,
    email: teacher.email_address,
    phoneNumber: teacher.phone_number,
    photo: teacher.photo,
    totalGroups: classrooms.length,
    classrooms: classrooms.join(', '),
    guidedLevel: {
      schoolLevelId: levelRow.school_levelid,
      level: levelRow.level,
      grade: levelRow.grade
    }
  }
}

export async function getAllTeachers() {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      teacherid,
      first_name,
      middle_name,
      last_name,
      second_last_name,
      gender,
      major,
      identification_card,
      email_address,
      phone_number
    `)
    .order('teacherid', { ascending: true })

  if (error) throw error

  const teachers = data.map(teacher => ({
    teacherid: teacher.teacherid,
    first_name: teacher.first_name?.trim() || '',
    middle_name: teacher.middle_name?.trim() || '',
    last_name: teacher.last_name?.trim() || '',
    second_last_name: teacher.second_last_name?.trim() || '',
    gender: teacher.gender,
    major: teacher.major,
    identification_card: teacher.identification_card?.trim() || '',
    email_address: teacher.email_address?.trim() || '',
    phone_number: teacher.phone_number?.trim() || ''
  }))

  return teachers
}

export async function getTeacherById(id) {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      teacherid,
      first_name,
      middle_name,
      last_name,
      second_last_name,
      gender,
      major,
      identification_card,
      email_address,
      phone_number,
      photo
    `)
    .eq('teacherid', id)
    .single()

  if (error) throw error

  const teacher = {
    teacherid: data.teacherid,
    first_name: data.first_name?.trim() || '',
    middle_name: data.middle_name?.trim() || '',
    last_name: data.last_name?.trim() || '',
    second_last_name: data.second_last_name?.trim() || '',
    gender: data.gender,
    major: data.major,
    identification_card: data.identification_card?.trim() || '',
    email_address: data.email_address?.trim() || '',
    phone_number: data.phone_number?.trim() || '',
    photo: data.photo?.trim() || ''
  }

  return teacher
}


export async function addTeacher(teacher, file) {
  try {
    let photoUrl = null;

    // Limpia nombres de claves y elimina espacios invisibles
    const cleanTeacher = Object.fromEntries(
      Object.entries(teacher).map(([key, value]) => [key.trim(), value])
    );

    if (file) {
      const fileExt = file.originalname.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${FOLDER}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file.buffer, { contentType: file.mimetype });

      if (uploadError) throw uploadError;

      const { data: urlData, error: urlError } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(filePath);

      if (urlError) throw urlError;

      photoUrl = urlData.publicUrl;
    }

    const { data, error } = await supabase
      .from(TABLE)
      .insert([{ ...cleanTeacher, photo: photoUrl }]);

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('addTeacher error:', err.message || err);
    throw err;
  }
}


export async function updateTeacher(id, updates, file) {
  try {
    // Limpieza de campos
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).map(([k, v]) => [k.trim(), v])
    );

    //  Actualizar datos del maestro sin imagen
    const { data, error } = await supabase
      .from(TABLE)
      .update(cleanUpdates)
      .eq(PK, id)
      .select();

    if (error) throw error;

    //  Subir imagen en background
    if (file) {
      console.log(' Subida de imagen iniciada...');
      const fileExt = file.originalname.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${FOLDER}/${fileName}`;

      supabase.storage
        .from(BUCKET)
        .upload(filePath, file.buffer, { contentType: file.mimetype, upsert: true })
        .then(() => {
          console.log('✅ Imagen subida, generando URL pública...');
          return supabase.storage.from(BUCKET).getPublicUrl(filePath);
        })
        .then(({ data: urlData, error: urlError }) => {
          if (urlError) throw urlError;
          return supabase.from(TABLE).update({ photo: urlData.publicUrl }).eq(PK, id);
        })
        .then(() => console.log('🎉 Imagen lista y campo photo actualizado'))
        .catch(err => console.error('❌ Error subiendo foto en background:', err));
    }

    // 3️⃣ Devuelve datos actualizados sin esperar la foto
    return data;
  } catch (err) {
    console.error('updateTeacher error:', err);
    throw err;
  }
}

export async function deleteTeacher(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

export async function getTeacherClasses(teacherId) {
  try {
    const { data, error } = await supabase
      .from('teacher_classes')
      .select(`
        level_classesid,
        level_classes (
          level_classesid,
          class_name,
          class_description,
          school_levels (
            grade,
            level
          )
        )
      `)
      .eq('teacherid', teacherId)
      .order('level_classesid', { ascending: true });

    if (error) throw error;

    // Transformar la data para que sea más fácil de usar en el frontend
    const classes = data.map(item => ({
      id: item.level_classes.level_classesid,
      name: item.level_classes.class_name,
      description: item.level_classes.class_description,
      grade: item.level_classes.school_levels?.grade || 'N/A',
      level: item.level_classes.school_levels?.level || 'N/A'
    }));

    return classes;
  } catch (error) {
    throw new Error(`Error fetching teacher classes: ${error.message}`);
  }
}

export async function countTeacher() {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('gender');

    if (error) throw error;

    let maleCount = 0;
    let femaleCount = 0;

    data.forEach(row => {
      if (row.gender === 'M') maleCount++;
      else if (row.gender === 'F') femaleCount++;
    });

    return {
      maleCount,
      femaleCount,
      totalTeachers: maleCount + femaleCount
    };

  } catch (error) {
    console.error('Error en countTeacher:', error);
    throw error;
  }
}
