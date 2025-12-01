
import supabase from '../config/db.js'

const TABLE = 'teachers'
const PK = 'teacherid'
const FOLDER= 'teachers'
const BUCKET = 'ProfileImages'
const TEACHERS_TABLE = 'teachers'
const SCHOOL_LEVELS_TABLE = 'school_levels'
const LEVEL_CLASSES_TABLE = 'level_classes'
const TEACHER_CLASSES_TABLE = 'teacher_classes'
const TEACHER_PK = 'teacherid'


// --- OBTENER TODOS LOS MAESTROS CON SUS RELACIONES COMPLETAS ---
export async function getAllTeachersWithRelations() {
  try {
    const { data, error } = await supabase
      .from(TEACHERS_TABLE)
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
        photo,
        school_levels (
          school_levelid,
          grade,
          level,
          monthly_payment,
          level_classes (
            level_classesid,
            class_name,
            class_description
          )
        ),
        teacher_classes (
          teacher_classesid,
          level_classesid,
          level_classes (
            level_classesid,
            class_name,
            class_description,
            school_levels (
              school_levelid,
              grade,
              level
            )
          )
        )
      `)
      .order('teacherid', { ascending: true })

    if (error) throw error

    const teachers = data.map(teacher => {
      // Información básica del maestro
      const cleanTeacher = {
        teacherid: teacher.teacherid,
        first_name: teacher.first_name?.trim() || '',
        middle_name: teacher.middle_name?.trim() || '',
        last_name: teacher.last_name?.trim() || '',
        second_last_name: teacher.second_last_name?.trim() || '',
        gender: teacher.gender,
        major: teacher.major,
        identification_card: teacher.identification_card?.trim() || '',
        email_address: teacher.email_address?.trim() || '',
        phone_number: teacher.phone_number?.trim() || '',
        photo: teacher.photo?.trim() || ''
      }

      // Niveles escolares que guía (school_levels)
      const guidedLevels = teacher.school_levels?.map(level => ({
        school_levelid: level.school_levelid,
        grade: level.grade,
        level: level.level,
        monthly_payment: level.monthly_payment,
        classes: level.level_classes?.map(cls => ({
          level_classesid: cls.level_classesid,
          class_name: cls.class_name,
          class_description: cls.class_description
        })) || []
      })) || []

      // Clases que imparte (teacher_classes)
      const taughtClasses = teacher.teacher_classes?.map(tc => ({
        teacher_classesid: tc.teacher_classesid,
        level_classesid: tc.level_classes.level_classesid,
        class_name: tc.level_classes.class_name,
        class_description: tc.level_classes.class_description,
        school_level: {
          school_levelid: tc.level_classes.school_levels?.school_levelid,
          grade: tc.level_classes.school_levels?.grade,
          level: tc.level_classes.school_levels?.level
        }
      })) || []

      return {
        ...cleanTeacher,
        guidedLevels,
        taughtClasses,
        totalGuidedLevels: guidedLevels.length,
        totalTaughtClasses: taughtClasses.length
      }
    })

    return teachers
  } catch (error) {
    console.error('Error en getAllTeachersWithRelations:', error)
    throw error
  }
}

// --- OBTENER MAESTRO POR ID CON RELACIONES COMPLETAS ---
export async function getTeacherWithRelationsById(teacherId) {
  try {
    const { data, error } = await supabase
      .from(TEACHERS_TABLE)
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
        photo,
        school_levels (
          school_levelid,
          grade,
          level,
          monthly_payment,
          level_classes (
            level_classesid,
            class_name,
            class_description
          )
        ),
        teacher_classes (
          teacher_classesid,
          level_classesid,
          level_classes (
            level_classesid,
            class_name,
            class_description,
            school_levels (
              school_levelid,
              grade,
              level,
              monthly_payment
            )
          )
        )
      `)
      .eq('teacherid', teacherId)
      .single()

    if (error) throw error

    // Información básica del maestro
    const cleanTeacher = {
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

    // Niveles escolares que guía
    const guidedLevels = data.school_levels?.map(level => ({
      school_levelid: level.school_levelid,
      grade: level.grade,
      level: level.level,
      monthly_payment: level.monthly_payment,
      classes: level.level_classes?.map(cls => ({
        level_classesid: cls.level_classesid,
        class_name: cls.class_name,
        class_description: cls.class_description
      })) || []
    })) || []

    // Clases que imparte
    const taughtClasses = data.teacher_classes?.map(tc => ({
      teacher_classesid: tc.teacher_classesid,
      level_classesid: tc.level_classes.level_classesid,
      class_name: tc.level_classes.class_name,
      class_description: tc.level_classes.class_description,
      school_level: {
        school_levelid: tc.level_classes.school_levels?.school_levelid,
        grade: tc.level_classes.school_levels?.grade,
        level: tc.level_classes.school_levels?.level,
        monthly_payment: tc.level_classes.school_levels?.monthly_payment
      }
    })) || []

    return {
      ...cleanTeacher,
      guidedLevels,
      taughtClasses,
      totalGuidedLevels: guidedLevels.length,
      totalTaughtClasses: taughtClasses.length
    }
  } catch (error) {
    console.error('Error en getTeacherWithRelationsById:', error)
    throw error
  }
}

// --- ASIGNAR MAESTRO COMO GUÍA DE UN NIVEL ESCOLAR ---
export async function assignTeacherToSchoolLevel(teacherId, schoolLevelId) {
  try {
    const { data, error } = await supabase
      .from(SCHOOL_LEVELS_TABLE)
      .update({ teacherid: teacherId })
      .eq('school_levelid', schoolLevelId)
      .select()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error en assignTeacherToSchoolLevel:', error)
    throw error
  }
}

// --- REMOVER MAESTRO COMO GUÍA DE UN NIVEL ESCOLAR ---
export async function removeTeacherFromSchoolLevel(schoolLevelId) {
  try {
    const { data, error } = await supabase
      .from(SCHOOL_LEVELS_TABLE)
      .update({ teacherid: null })
      .eq('school_levelid', schoolLevelId)
      .select()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error en removeTeacherFromSchoolLevel:', error)
    throw error
  }
}

// --- ASIGNAR MAESTRO A UNA CLASE (IMPARTIR CLASE) ---
export async function assignTeacherToClass(teacherId, levelClassesId) {
  try {
    // Verificar si ya existe la asignación
    const { data: existing, error: checkError } = await supabase
      .from(TEACHER_CLASSES_TABLE)
      .select('teacher_classesid')
      .eq('teacherid', teacherId)
      .eq('level_classesid', levelClassesId)
      .single()

    if (checkError && checkError.code !== 'PGRST116') throw checkError

    if (existing) {
      throw new Error('El maestro ya está asignado a esta clase')
    }

    const { data, error } = await supabase
      .from(TEACHER_CLASSES_TABLE)
      .insert([
        {
          teacherid: teacherId,
          level_classesid: levelClassesId
        }
      ])
      .select()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error en assignTeacherToClass:', error)
    throw error
  }
}

// --- REMOVER MAESTRO DE UNA CLASE ---
export async function removeTeacherFromClass(teacherClassesId) {
  try {
    const { data, error } = await supabase
      .from(TEACHER_CLASSES_TABLE)
      .delete()
      .eq('teacher_classesid', teacherClassesId)
      .select()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error en removeTeacherFromClass:', error)
    throw error
  }
}

// --- OBTENER NIVELES ESCOLARES DISPONIBLES PARA ASIGNAR ---
export async function getAvailableSchoolLevels() {
  try {
    const { data, error } = await supabase
      .from(SCHOOL_LEVELS_TABLE)
      .select(`
        school_levelid,
        grade,
        level,
        monthly_payment,
        teachers (
          teacherid,
          first_name,
          middle_name,
          last_name,
          second_last_name
        )
      `)
      .order('school_levelid', { ascending: true })

    if (error) throw error

    const levels = data.map(level => ({
      school_levelid: level.school_levelid,
      grade: level.grade,
      level: level.level,
      monthly_payment: level.monthly_payment,
      current_teacher: level.teachers ? {
        teacherid: level.teachers.teacherid,
        full_name: [
          level.teachers.first_name,
          level.teachers.middle_name,
          level.teachers.last_name,
          level.teachers.second_last_name
        ].filter(Boolean).map(n => n.trim()).join(' ')
      } : null,
      is_available: !level.teachers
    }))

    return levels
  } catch (error) {
    console.error('Error en getAvailableSchoolLevels:', error)
    throw error
  }
}

// --- OBTENER CLASES DISPONIBLES PARA ASIGNAR ---
export async function getAvailableClasses() {
  try {
    const { data, error } = await supabase
      .from(LEVEL_CLASSES_TABLE)
      .select(`
        level_classesid,
        class_name,
        class_description,
        school_levels (
          school_levelid,
          grade,
          level
        )
      `)
      .order('level_classesid', { ascending: true })

    if (error) throw error

    const classes = data.map(cls => ({
      level_classesid: cls.level_classesid,
      class_name: cls.class_name,
      class_description: cls.class_description,
      school_level: {
        school_levelid: cls.school_levels.school_levelid,
        grade: cls.school_levels.grade,
        level: cls.school_levels.level
      }
    }))

    return classes
  } catch (error) {
    console.error('Error en getAvailableClasses:', error)
    throw error
  }
}

// --- OBTENER MAESTROS PARA SELECTOR (ID + NOMBRE) ---
export async function getTeachersForSelector() {
  try {
    const { data, error } = await supabase
      .from(TEACHERS_TABLE)
      .select(`
        teacherid,
        first_name,
        middle_name,
        last_name,
        second_last_name
      `)
      .order('first_name', { ascending: true })

    if (error) throw error

    const teachers = data.map(teacher => ({
      teacherid: teacher.teacherid,
      full_name: [
        teacher.first_name,
        teacher.middle_name,
        teacher.last_name,
        teacher.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ')
    }))

    return teachers
  } catch (error) {
    console.error('Error en getTeachersForSelector:', error)
    throw error
  }
}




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
      phone_number,
      status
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
    phone_number: teacher.phone_number?.trim() || '',
    status: teacher.status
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

    // 1. Actualizar datos del maestro sin imagen
    const { data, error } = await supabase
      .from(TABLE)
      .update(cleanUpdates)
      .eq(PK, id)
      .select();

    if (error) throw error;

    // 2. Si hay archivo, subirlo y actualizar el campo photo de forma síncrona
    if (file) {
      console.log('Subida de imagen iniciada...');
      const fileExt = file.originalname.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${FOLDER}/${fileName}`;

      // Await the upload
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file.buffer, { contentType: file.mimetype, upsert: true });

      if (uploadError) throw uploadError;

      console.log('✅ Imagen subida, generando URL pública...');
      const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(filePath);

      // Await the photo field update
      const { error: photoError } = await supabase
        .from(TABLE)
        .update({ photo: urlData.publicUrl })
        .eq(PK, id);

      if (photoError) throw photoError;

      console.log('🎉 Imagen lista y campo photo actualizado');

      // Reload the final updated data to include the new photo URL
      const { data: finalData, error: reloadError } = await supabase
        .from(TABLE)
        .select()
        .eq(PK, id);

      if (reloadError) throw reloadError;
      return finalData;
    }

    // 3. Devuelve datos actualizados después de todo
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

// --- REPORTE DE ESTUDIANTES POR GRADO DEL PROFESOR (CORREGIDO) ---
export async function getStudentsReportByTeacherClass(levelClassId, reportType = 'all') {
  try {
    // Primero obtener información de la clase
    const { data: classData, error: classError } = await supabase
      .from('level_classes')
      .select(`
        level_classesid,
        class_name,
        class_description,
        school_levels (
          school_levelid,
          grade,
          level,
          teacherid,
          teachers (
            teacherid,
            first_name,
            middle_name,
            last_name,
            second_last_name
          )
        )
      `)
      .eq('level_classesid', levelClassId)
      .single();

    if (classError) throw classError;
    if (!classData) throw new Error('Clase no encontrada');

    // Obtener estudiantes de esta clase
    const { data: studentsData, error: studentsError } = await supabase
      .from('student_tuitions')
      .select(`
        student_tuitionid,
        studentid,
        students (
          studentid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          gender,
          birth_date,
          phone_number,
          code_MINED,
          status
        )
      `)
      .eq('school_levelid', classData.school_levels.school_levelid)
      .eq('scholarship', false);

    if (studentsError) throw studentsError;

    // Obtener datos académicos por separado (relación correcta: students → academic_data)
    const studentIds = studentsData.map(st => st.studentid);
    
    const { data: academicData, error: academicError } = await supabase
      .from('academic_data')
      .select(`
        studentid,
        grade_of_entry,
        school_of_origin,
        reason_of_admision
      `)
      .in('studentid', studentIds);

    if (academicError) throw academicError;

    // Obtener asistencias de los estudiantes
    const studentTuitionIds = studentsData.map(st => st.student_tuitionid);
    const { data: assistancesData, error: assistancesError } = await supabase
      .from('assistances')
      .select(`
        student_tuitionid,
        assistance_date,
        status
      `)
      .in('student_tuitionid', studentTuitionIds)
      .order('assistance_date', { ascending: false });

    if (assistancesError) throw assistancesError;

    // Obtener calificaciones de los estudiantes
    const { data: gradesData, error: gradesError } = await supabase
      .from('grades')
      .select(`
        student_tuitionid,
        grade,
        evaluation_type,
        evaluative_cut,
        assignmentid,
        assignments (
          title,
          max_score
        )
      `)
      .in('student_tuitionid', studentTuitionIds);

    if (gradesError) throw gradesError;

    // Procesar los datos
    const reportData = studentsData.map(studentTuition => {
      const student = studentTuition.students;
      
      // Buscar datos académicos para este estudiante
      const academic = academicData?.find(ad => ad.studentid === student.studentid) || {};
      
      // Calcular asistencias
      const studentAssistances = assistancesData?.filter(a => 
        a.student_tuitionid === studentTuition.student_tuitionid
      ) || [];
      
      const totalAssistances = studentAssistances.length;
      const presentAssistances = studentAssistances.filter(a => a.status).length;
      const absencePercentage = totalAssistances > 0 ? 
        ((totalAssistances - presentAssistances) / totalAssistances * 100).toFixed(1) : 0;

      // Calcular promedio de calificaciones
      const studentGrades = gradesData?.filter(g => 
        g.student_tuitionid === studentTuition.student_tuitionid
      ) || [];
      
      const validGrades = studentGrades.filter(g => g.grade !== null);
      const averageGrade = validGrades.length > 0 ? 
        (validGrades.reduce((sum, g) => sum + parseFloat(g.grade), 0) / validGrades.length).toFixed(1) : 'N/A';

      // Nombre completo
      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      return {
        studentId: student.studentid,
        fullName,
        gender: student.gender === 'M' ? 'Masculino' : 'Femenino',
        birthDate: new Date(student.birth_date).toLocaleDateString('es-ES'),
        phoneNumber: student.phone_number || 'N/A',
        codeMINED: student.code_MINED,
        status: student.status ? 'Activo' : 'Inactivo',
        gradeOfEntry: academic.grade_of_entry || 'N/A',
        schoolOfOrigin: academic.school_of_origin || 'N/A',
        reasonOfAdmission: academic.reason_of_admision || 'N/A',
        totalAssistances,
        presentAssistances,
        absencePercentage: `${absencePercentage}%`,
        averageGrade,
        totalGrades: validGrades.length
      };
    });

    // Información de la clase para el reporte
    const classInfo = {
      className: classData.class_name,
      classDescription: classData.class_description,
      grade: classData.school_levels.grade,
      level: classData.school_levels.level,
      teacherName: [
        classData.school_levels.teachers.first_name,
        classData.school_levels.teachers.middle_name,
        classData.school_levels.teachers.last_name,
        classData.school_levels.teachers.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' '),
      totalStudents: reportData.length,
      generatedDate: new Date().toLocaleDateString('es-ES'),
      generatedTime: new Date().toLocaleTimeString('es-ES')
    };

    return {
      classInfo,
      students: reportData
    };

  } catch (error) {
    console.error('Error en getStudentsReportByTeacherClass:', error);
    throw error;
  }
}

export async function ChangeStatusTeacher(teacherid) {
  try {
    // 1. Obtener el estado actual
    const { data, error } = await supabase
      .from("teachers")
      .select("status")
      .eq("teacherid", teacherid)
      .single();

    if (error || !data) {
      return { success: false, message: "Teacher no encontrado" };
    }

    const newStatus = !data.status;

    // 2. Actualizar el estado
    const { error: updateError } = await supabase
      .from("teachers")
      .update({ status: newStatus })
      .eq("teacherid", teacherid);

    if (updateError) {
      return { success: false, message: "No se pudo actualizar el estado" };
    }

    return {
      success: true,
      message: "Estado actualizado correctamente",
      newStatus,
    };

  } catch (err) {
    console.error("Error en ChangeStatusTeacher:", err);
    return { success: false, message: "Error interno del servidor" };
  }
}

// --- OBTENER INFORMACIÓN COMPLETA DEL MAESTRO USANDO LA FUNCIÓN POSTGRES (ESTRUCTURADA) ---
export async function getTeacherCompleteInfo(teacherId) {
  try {
    // Llamar directamente a la función de PostgreSQL
    const { data, error } = await supabase
      .rpc('get_teacher_complete_info', { 
        p_teacherid: teacherId 
      })

    if (error) {
      console.error('Error en getTeacherCompleteInfo:', error)
      throw error
    }

    // Si no se encontró el maestro
    if (!data || data.length === 0) {
      return null
    }

    // Procesar y estructurar los datos
    const structuredData = structureTeacherCompleteInfo(data)
    
    return structuredData
  } catch (error) {
    console.error('Error en getTeacherCompleteInfo:', error)
    throw error
  }
}

// --- FUNCIÓN PARA ESTRUCTURAR LOS DATOS DEL MAESTRO ---
function structureTeacherCompleteInfo(rawData) {
  if (!rawData || rawData.length === 0) return null

  const firstRow = rawData[0]
  
  // Información básica del maestro
  const teacher = {
    teacherid: firstRow.teacher_id,
    first_name: firstRow.first_name?.trim() || '',
    middle_name: firstRow.middle_name?.trim() || '',
    last_name: firstRow.last_name?.trim() || '',
    second_last_name: firstRow.second_last_name?.trim() || '',
    gender: firstRow.gender,
    phone_number: firstRow.phone_number?.trim() || '',
    identification_card: firstRow.identification_card?.trim() || '',
    major: firstRow.major?.trim() || '',
    email_address: firstRow.email_address?.trim() || '',
    photo: firstRow.photo?.trim() || '',
    status: firstRow.teacher_status
  }

  // Información del usuario (si existe)
  const user = firstRow.user_id ? {
    userid: firstRow.user_id,
    user_name: firstRow.user_name?.trim() || '',
    user_type: firstRow.user_type?.trim() || ''
  } : null

  // Clases asignadas (procesar múltiples filas)
  const assignedClasses = []
  const uniqueClassIds = new Set()

  rawData.forEach(row => {
    // Solo procesar filas que tengan información de clases
    if (row.level_classesid && !uniqueClassIds.has(row.level_classesid)) {
      uniqueClassIds.add(row.level_classesid)
      
      assignedClasses.push({
        teacher_classesid: row.class_assignment_id,
        level_classesid: row.level_classesid,
        class_name: row.class_name?.trim() || '',
        class_description: row.class_description?.trim() || '',
        school_level: {
          school_levelid: row.school_levelid,
          grade: row.grade?.trim() || '',
          level: row.level?.trim() || '',
          monthly_payment: row.monthly_payment
        }
      })
    }
  })

  return {
    teacher,
    user,
    assigned_classes: assignedClasses
  }
}