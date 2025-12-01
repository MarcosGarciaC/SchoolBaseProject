import supabase from '../config/db.js'

const TABLE = 'students'
const PK = 'studentid'
const BUCKET = 'ProfileImages'
const FOLDER= 'students'

//Funciona 
export async function getAllStudents() {
  const { data, error } = await supabase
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
      illnesses,
      photo,
      phone_number,
      status,
      code_MINED
    `)
    .order('studentid', { ascending: true }); 

  if (error) throw error;

  //Mapeo de datos para ordenarlos
  const students = data.map(student => ({
    studentid: student.studentid,
    first_name: student.first_name?.trim() || '',
    middle_name: student.middle_name?.trim() || '',
    last_name: student.last_name?.trim() || '',
    second_last_name: student.second_last_name?.trim() || '',
    gender: student.gender,
    birth_date: student.birth_date,
    home_address: student.home_address?.trim() || '',
    illnesses: student.illnesses?.trim()|| '',
    photo:student.photo,
    phone_number: student.phone_number,
    status:student.status,
    code_MINED:student.code_MINED

  }));

  return students;
}
//obtiene student by ID//funciona
export async function getStudentById(id) {
  const { data, error } = await supabase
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
      illnesses,
      photo,
      phone_number,
      status,
      code_MINED,
      academic_data (
        academic_dataid,
        grade_of_entry,
        school_of_origin,
        reason_of_admision,
        general_observs
      ),
      student_tutors (
        tutorid,
        tutors (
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
        )
      ),
      student_tuitions (
        student_tuitionid,
        tuition_date,
        scholarship,
        school_levels (
          school_levelid,
          grade,
          level,
          monthly_payment
        )
      )
    `)
    .eq('studentid', id)
    .single();

  if (error) throw error;

  // Procesar los tutores
  const tutors = data.student_tutors?.map(st => ({
    tutorid: st.tutors.tutorid,
    first_name: st.tutors.first_name?.trim() || '',
    middle_name: st.tutors.middle_name?.trim() || '',
    last_name: st.tutors.last_name?.trim() || '',
    second_last_name: st.tutors.second_last_name?.trim() || '',
    profession: st.tutors.profession?.trim() || '',
    identification_card: st.tutors.identification_card,
    gender: st.tutors.gender,
    work_place: st.tutors.work_place?.trim() || '',
    relationship: st.tutors.relationship?.trim() || '',
    home_address: st.tutors.home_address?.trim() || '',
    email_address: st.tutors.email_address?.trim() || '',
    phone_number: st.tutors.phone_number
  })) || [];

  // Procesar las matrículas
  const tuitions = data.student_tuitions?.map(st => ({
    student_tuitionid: st.student_tuitionid,
    tuition_date: st.tuition_date,
    scholarship: st.scholarship,
    grade: st.school_levels?.grade,
    level: st.school_levels?.level,
    monthly_payment: st.school_levels?.monthly_payment,
    school_levelid: st.school_levels?.school_levelid
  })) || [];

  // Obtener la matrícula más reciente (si existe)
  const latestTuition = tuitions.length > 0 
    ? tuitions.reduce((latest, current) => 
        new Date(current.tuition_date) > new Date(latest.tuition_date) ? current : latest
      )
    : null;

  // Mapeo de datos para ordenarlos
  const student = {
    studentid: data.studentid,
    first_name: data.first_name?.trim() || '',
    middle_name: data.middle_name?.trim() || '',
    last_name: data.last_name?.trim() || '',
    second_last_name: data.second_last_name?.trim() || '',
    gender: data.gender,
    birth_date: data.birth_date,
    home_address: data.home_address?.trim() || '',
    illnesses: data.illnesses,
    photo: data.photo,
    phone_number: data.phone_number,
    status: data.status,
    code_MINED: data.code_MINED,
    // Datos académicos
    academic_data: data.academic_data?.[0] ? {
      academic_dataid: data.academic_data[0].academic_dataid,
      grade_of_entry: data.academic_data[0].grade_of_entry,
      school_of_origin: data.academic_data[0].school_of_origin,
      reason_of_admision: data.academic_data[0].reason_of_admision,
      general_observs: data.academic_data[0].general_observs
    } : null,
    // Tutores
    tutors: tutors,
    // Información de matrícula actual
    current_tuition: latestTuition ? {
      student_tuitionid: latestTuition.student_tuitionid,
      enrollment_year: new Date(latestTuition.tuition_date).getFullYear(),
      enrollment_date: latestTuition.tuition_date,
      grade: latestTuition.grade,
      level: latestTuition.level,
      monthly_payment: latestTuition.monthly_payment,
      scholarship: latestTuition.scholarship
    } : null,
    // Historial completo de matrículas
    tuition_history: tuitions
  };

  return student;
}


export async function addStudent(student, file) {
  try {
    // Limpiar nombres de claves y eliminar espacios invisibles
    const cleanStudent = Object.fromEntries(
      Object.entries(student).map(([key, value]) => [key.trim(), value])
    );

    // 1️⃣ Insertar datos del estudiante sin foto
    const { data, error } = await supabase.from(TABLE).insert([cleanStudent]).select();
    if (error) throw error;

    // 2️⃣ Subir imagen en background si existe
    if (file) {
      console.log('🔄 Subida de imagen iniciada...');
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
          return supabase.from(TABLE).update({ photo: urlData.publicUrl }).eq(PK, data[0][PK]);
        })
        .then(() => console.log('🎉 Imagen lista y campo photo actualizado'))
        .catch(err => console.error('❌ Error subiendo foto en background:', err));
    }

    return data;
  } catch (err) {
    console.error('addStudent error:', err);
    throw err;
  }
}


export async function updateStudent(id, updates, file) {
  try {
    // Limpiar nombres de claves y eliminar espacios invisibles
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).map(([key, value]) => [key.trim(), value])
    );

    // 1️⃣ Actualizar datos del estudiante sin foto
    const { data, error } = await supabase.from(TABLE).update(cleanUpdates).eq(PK, id).select();
    if (error) throw error;

    // 2️⃣ Subir imagen en background si existe
    if (file) {
      console.log('🔄 Subida de imagen iniciada...');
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

    return data;
  } catch (err) {
    console.error('updateStudent error:', err);
    throw err;
  }
}

export async function deleteStudent(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

/**
 * Obtiene una lista de estudiantes con su información académica y tutores.
 * Utiliza múltiples consultas separadas y une los resultados en el backend.
 * @returns {Array} - Array de objetos con la información detallada del estudiante.
 */
//Funciona
export async function getStudentsWithAcademicDataAndTutor() {
  // 1. Obtener todos los estudiantes
  let { data: studentsData, error: studentsError } = await supabase
    .from(TABLE)
    .select('*') // Seleccionamos todos los campos de la tabla principal
    .order('last_name'); // Opcional: Ordenar por apellido del estudiante

  if (studentsError) {
    console.error("Error fetching students:", studentsError);
    throw studentsError;
  }

  // 2. Obtener información académica
  let { data: academicData, error: academicError } = await supabase
    .from('academic_data')
    .select('*'); // Seleccionamos todos los campos de academic_data

  if (academicError) {
    console.error("Error fetching academic data:", academicError);
    throw academicError;
  }

  // 3. Obtener información de tutores y su relación con estudiantes
  let { data: tutorsData, error: tutorsError } = await supabase
    .from('student_tutors')
    .select(`
      studentid,
      tutorid,
      tutors (
        first_name,
        middle_name,
        last_name,
        second_last_name,
        relationship
      )
    `);

  if (tutorsError) {
    console.error("Error fetching tutors data:", tutorsError);
    throw tutorsError;
  }

  // 4. Mapear la información académica por studentID para acceso rápido
  const academicMap = {};
  academicData.forEach(row => {
    academicMap[row.studentid] = {
      gradeOfEntry: row.grade_of_entry,
      schoolOfOrigin: row.school_of_origin,
      reasonOfAdmission: row.reason_of_admission,
      generalObservs: row.general_observs
    };
  });

  // 5. Mapear la información de tutores por studentID para agruparlos
  const tutorsMap = {};
  tutorsData.forEach(row => {
    if (!tutorsMap[row.studentid]) tutorsMap[row.studentid] = [];

    if (row.tutors) {
      tutorsMap[row.studentid].push({
        tutorId: row.tutorid,
        first_name: row.tutors.first_name,
        last_name: row.tutors.last_name,
        relationship: row.tutors.relationship
      });
    }
  });

  // 6. Combinar los datos en la estructura final deseada
  const processedData = studentsData.map(student => {
    // Buscar información académica correspondiente
    const academicInfo = academicMap[student.studentid] || null;

    // Buscar tutores correspondientes
    const tutorsList = tutorsMap[student.studentid] || [];

    // Devolver el objeto con la estructura final
    return {
      studentid: student.studentid,
      first_name: student.first_name,
      middle_name: student.middle_name,
      last_name: student.last_name,
      second_last_name: student.second_last_name,
      birth_date: student.birth_date,
      homeAddress: student.home_address,
      illnesses: student.illnesses,
      phoneNumber: student.phone_number,
      photo: student.photo,
      status: student.status,
      academicData: academicInfo,
      tutors: tutorsList // Lista de tutores para este estudiante
    };
  });

  return processedData;
}
//funciona 
export async function getStudentTuitionAndGradesById(studentId) {
 
  const { data: tuitions, error: tuitionError } = await supabase
    .from('student_tuitions')
    .select(`
      studentid,
      tuition_date,
      school_levelid,
      scholarship,
      students (
        first_name,
        last_name,
        code_MINED
      ),
      school_levels (
        grade
      )
    `)
    .eq('studentid', studentId);

  if (tuitionError) throw new Error(`Failed to fetch data: ${tuitionError.message}`);
  if (!tuitions?.length) return [];

  //  Encontrar la matrícula más reciente
  const latestTuition = tuitions.reduce((latest, current) => {
    const currentDate = new Date(current.tuition_date || '1970-01-01');
    const latestDate = new Date(latest.tuition_date || '1970-01-01');
    return currentDate > latestDate ? current : latest;
  }, tuitions[0]);

  //  Buscar las clases de ese nivel escolar
  const { data: levelClasses, error: levelError } = await supabase
    .from('level_classes')
    .select('class_name, class_description, level_classesid')
    .eq('school_levelid', latestTuition.school_levelid);

  if (levelError) throw new Error(`Failed to fetch level classes: ${levelError.message}`);

  //  Formatear salida
  const formattedData = {
    studentID: latestTuition.studentid,
    first_name: latestTuition.students?.first_name || '',
    last_name: latestTuition.students?.last_name || '',
    code_MINED: latestTuition.students?.code_MINED || '',
    tuition_date: latestTuition.tuition_date || null,
    scholarship: latestTuition.scholarship || '',
    grade: latestTuition.school_levels?.grade || '',
    school_levelid: latestTuition.school_levelid,
    classes: levelClasses || []
  };

  return [formattedData];
}

//Obtener los estudiantes y todas las classes que llevan 
export async function getAllStudentsTuitionAndGrades() {
  // Obtener todas las matrículas con información del estudiante y nivel escolar
  const { data: tuitions, error: tuitionError } = await supabase
    .from('student_tuitions')
    .select(`
      studentid,
      tuition_date,
      school_levelid,
      students (
        first_name,
        last_name,
        code_MINED
      ),
      school_levels (
        grade
      )
    `);

  if (tuitionError) throw new Error(`Failed to fetch tuitions: ${tuitionError.message}`);
  if (!tuitions?.length) return [];

  //  Agrupar por estudiante para obtener la matrícula más reciente
  const latestTuitionsByStudent = Object.values(
    tuitions.reduce((acc, curr) => {
      const sid = curr.studentid;
      const currentDate = new Date(curr.tuition_date || '1970-01-01');
      const latestDate = new Date(acc[sid]?.tuition_date || '1970-01-01');
      if (!acc[sid] || currentDate > latestDate) acc[sid] = curr;
      return acc;
    }, {})
  );

  //  Obtener clases de todos los niveles en una sola consulta
  const levelIds = [...new Set(latestTuitionsByStudent.map(t => t.school_levelid))];
  const { data: allLevelClasses, error: levelError } = await supabase
    .from('level_classes')
    .select('school_levelid, class_name, class_description, level_classesid')
    .in('school_levelid', levelIds);

  if (levelError) throw new Error(`Failed to fetch level classes: ${levelError.message}`);

  //  Formatear resultado
  const formattedData = latestTuitionsByStudent.map(tuition => ({
    studentID: tuition.studentid,
    first_name: tuition.students?.first_name || '',
    last_name: tuition.students?.last_name || '',
    code_MINED: tuition.students?.code_MINED || '',
    tuition_date: tuition.tuition_date || null,
    grade: tuition.school_levels?.grade || '',
    school_levelid: tuition.school_levelid,
    classes: allLevelClasses?.filter(c => c.school_levelid === tuition.school_levelid) || []
  }));

  return formattedData;
}

export async function getLastTuitionAndPaymentsByStudentId(studentid) {
  try {
    // Obtener la matrícula más reciente del estudiante
    const { data: lastTuition, error: tuitionError } = await supabase
      .from('student_tuitions')
      .select('student_tuitionid, tuitionid, tuition_date, scholarship')
      .eq('studentid', studentid)
      .order('tuition_date', { ascending: false })
      .limit(1)
      .single();

    if (tuitionError) throw tuitionError;
    if (!lastTuition) return { error: 'No se encontró matrícula para el estudiante.' };

    //  Obtener datos del estudiante, la matrícula y sus pagos
    const { data, error } = await supabase
      .from('students')
      .select(`
        first_name,
        last_name,
        code_MINED,
        status:status,
        student_tuitions (
          tuition_date,
          scholarship,
          discountid(
          type,
          percent
          ),
          tuitions (
            tuition_fee,
            forniture,
            technology,
            library,
            school_ensurance,
            status
          ),
          payments (
            payment_amount,
            months,
            payment_date,
            status
          )
        )
      `)
      .eq('studentid', studentid);

    if (error) throw error;

    //  Filtrar solo la matrícula más reciente
    const result = {
      student: {
        first_name: data[0].first_name,
        last_name: data[0].last_name,
        code_MINED: data[0].code_MINED,
        student_status: data[0].status
      },
      tuition: data[0].student_tuitions.find(
        (t) => t.tuition_date === lastTuition.tuition_date
      )
    };

    return result;
  } catch (err) {
    console.error('Error obteniendo matrícula y pagos:', err.message);
    return { error: err.message };
  }
}

// 📁 studentsService.js

export async function getStudentsByClassId(level_classesid) {
  try {
    const currentYear = new Date().getFullYear();

    // 1️⃣ Obtener la clase y su nivel escolar
    const { data: classData, error: classError } = await supabase
      .from('level_classes')
      .select('level_classesid, class_name, class_description, school_levelid, school_levels(grade, level)')
      .eq('level_classesid', level_classesid)
      .single();

    if (classError) throw classError;
    if (!classData) return { error: 'Clase no encontrada' };

    // 2️⃣ Buscar estudiantes matriculados en ese nivel escolar y año actual
    const startOfYear = `${currentYear}-01-01`;
    const endOfYear = `${currentYear + 1}-01-01`;

    const { data: tuitions, error: tuitionError } = await supabase
      .from('student_tuitions')
      .select(`
        student_tuitionid,
        tuition_date,
        scholarship,
        students (
          studentid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          gender,
          birth_date,
          home_address,
          illnesses,
          photo,
          phone_number,
          status,
          code_MINED
        ),
        discountid (
          type,
          percent
        )
      `)
      .eq('school_levelid', classData.school_levelid)
      .gte('tuition_date', startOfYear)
      .lt('tuition_date', endOfYear);

    if (tuitionError) throw tuitionError;

    // 3️⃣ Formatear resultados
    const studentsInfo = tuitions.map(t => ({
      studentid: t.students?.studentid,
      full_name: `${t.students?.first_name || ''} ${t.students?.middle_name || ''} ${t.students?.last_name || ''} ${t.students?.second_last_name || ''}`.trim(),
      gender: t.students?.gender,
      birth_date: t.students?.birth_date,
      phone_number: t.students?.phone_number,
      address: t.students?.home_address,
      illnesses: t.students?.illnesses,
      status: t.students?.status,
      code_MINED: t.students?.code_MINED,
      scholarship: t.scholarship,
      discount: t.discountid
        ? {
            type: t.discountid.type,
            percent: t.discountid.percent
          }
        : null,
      tuition_date: t.tuition_date
    }));

    // 4️⃣ Retornar respuesta completa
    return {
      class: {
        class_name: classData.class_name,
        class_description: classData.class_description,
        level: classData.school_levels?.level,
        grade: classData.school_levels?.grade
      },
      year: currentYear,
      total_students: studentsInfo.length,
      students: studentsInfo
    };

  } catch (err) {
    console.error('Error en getStudentsByClassId:', err.message);
    throw err;
  }
}


export async function getGenderCountByClassId(level_classesid) {
  try {
    // 1️⃣ Obtener datos de la clase (class_name, description y nivel escolar)
    const { data: classData, error: classError } = await supabase
      .from('level_classes')
      .select(`
        level_classesid,
        class_name,
        class_description,
        school_levelid,
        school_levels (
          grade,
          level
        )
      `)
      .eq('level_classesid', level_classesid)
      .single();

    if (classError) throw classError;
    if (!classData) return { error: 'Clase no encontrada' };

    // 2️⃣ Obtener estudiantes de esa clase
    const { data: studentsData, error: studentsError } = await supabase
      .from('student_tuitions')
      .select(`
        studentid,
        students (
          gender
        )
      `)
      .eq('school_levelid', classData.school_levelid);

    if (studentsError) throw studentsError;

    // 3️⃣ Contar por género
    let male = 0;
    let female = 0;

    studentsData.forEach(row => {
      const gender = row.students?.gender;
      if (gender === 'M') male++;
      if (gender === 'F') female++;
    });

    const total = male + female;

    // 4️⃣ Formar respuesta completa
    return {
      class: {
        level_classesid: classData.level_classesid,
        class_name: classData.class_name,
        class_description: classData.class_description,
        grade: classData.school_levels?.grade,
        level: classData.school_levels?.level
      },
      counts: {
        male,
        female,
        total
      }
    };

  } catch (err) {
    console.error('Error en getGenderCountByClassId:', err.message);
    throw err;
  }
}

export async function getStudentsGenderCount() {
  try {
    const { data, error } = await supabase
      .from('students')
      .select(`
        gender,
        studentid,
        student_tuitions ( studentid )
      `);

    if (error) throw error;

    let male = 0;
    let female = 0;

    data.forEach(row => {
      // Si el estudiante tiene matrículas en student_tuitions
      if (row.student_tuitions && row.student_tuitions.length > 0) {
        if (row.gender === 'M') male++;
        if (row.gender === 'F') female++;
      }
    });

    return {
      male,
      female,
      total: male + female
    };

  } catch (error) {
    console.error('Error en getStudentsGenderCount:', error);
    throw error;
  }
}

export async function getStudentsWithTuitionAndLevelInfo() {
  try {
    // 1. Obtener todos los estudiantes con sus matrículas y datos del nivel escolar
    const { data, error } = await supabase
      .from('students')
      .select(`
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        "code_MINED",
        phone_number,
        birth_date,
        home_address,
        illnesses,
        status,
        student_tuitions (
          student_tuitionid,
          tuition_date,
          scholarship,
          discountid,
          school_levelid,
          school_levels (
            school_levelid,
            grade,
            level,
            monthly_payment
          )
        )
      `)
      .order('studentid', { ascending: true });

    if (error) throw error;

    // 2. Procesar los datos para quedarnos con la matrícula más reciente por estudiante
    const processedStudents = data.map(student => {
      const tuitions = student.student_tuitions || [];
      
      // Ordenar matrículas por fecha (más reciente primero)
      const sortedTuitions = tuitions.sort((a, b) => 
        new Date(b.tuition_date) - new Date(a.tuition_date)
      );

      const latestTuition = sortedTuitions[0] || null;

      // Construir nombre completo
      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ]
        .filter(Boolean)
        .join(' ')
        .trim();

      return {
        studentid: student.studentid,
        student_name: fullName,
        code_MINED: student.code_MINED,
        phone_number: student.phone_number,
        birth_date: student.birth_date,
        home_address: student.home_address,
        illnesses: student.illnesses,
        status: student.status,

        // Datos de la matrícula más reciente (o null si no tiene)
        student_tuitionid: latestTuition?.student_tuitionid || null,
        tuition_date: latestTuition?.tuition_date || null,
        scholarship: latestTuition?.scholarship || null,
        discountid: latestTuition?.discountid || null,

        // Datos del nivel escolar
        school_levelid: latestTuition?.school_levels?.school_levelid || null,
        grade: latestTuition?.school_levels?.grade || null,
        level: latestTuition?.school_levels?.level || null,
        monthly_payment: latestTuition?.school_levels?.monthly_payment || null
      };
    });

    return processedStudents;

  } catch (err) {
    console.error('Error en getStudentsWithTuitionAndLevelInfo:', err.message);
    throw err;
  }
}
export async function addNewStudentComplete({ student, file, tutors = [], academicData, tuitionData, user }) {
  try {
    // Función helper para limpiar datos de forma segura
    const cleanValue = (value) => {
      if (value === null || value === undefined) return null;
      if (typeof value === 'string') return value.trim();
      if (typeof value === 'number') return value;
      if (typeof value === 'boolean') return value;
      return value; // Para otros tipos (array, object, etc.)
    };

    // Limpiar datos del estudiante de forma segura
    const cleanStudent = {};
    for (const [key, value] of Object.entries(student)) {
      cleanStudent[key.trim()] = cleanValue(value);
    }

    // Paso 1: Manejar tutores (nuevos o existentes)
    const tutorIds = [];
    for (const tutor of tutors) {
      const cleanTutor = {};
      for (const [key, value] of Object.entries(tutor)) {
        cleanTutor[key.trim()] = cleanValue(value);
      }

      // Solo buscar tutor si tiene cédula
      let existingTutor = null;
      if (cleanTutor.identification_card) {
        const { data, error: checkError } = await supabase
          .from('tutors')
          .select('tutorid')
          .eq('identification_card', cleanTutor.identification_card)
          .single();

        if (checkError && checkError.code !== 'PGRST116') {
          console.error('Error buscando tutor:', checkError);
          throw checkError;
        }
        existingTutor = data;
      }

      let tutorId;
      if (existingTutor) {
        tutorId = existingTutor.tutorid;
        console.log(`Tutor existente encontrado: ${tutorId}`);
      } else {
        // Insertar nuevo tutor
        const { data: newTutor, error: insertError } = await supabase
          .from('tutors')
          .insert([cleanTutor])
          .select('tutorid')
          .single();
        
        if (insertError) {
          console.error('Error insertando tutor:', insertError);
          throw insertError;
        }
        tutorId = newTutor.tutorid;
        console.log(`Nuevo tutor creado: ${tutorId}`);
      }
      tutorIds.push(tutorId);
    }

    // Paso 2: Insertar estudiante
    console.log('Insertando estudiante:', cleanStudent);
    const { data: insertedStudent, error: studentError } = await supabase
      .from('students')
      .insert([cleanStudent])
      .select('studentid')
      .single();
    
    if (studentError) {
      console.error('Error insertando estudiante:', studentError);
      throw studentError;
    }
    const studentId = insertedStudent.studentid;
    console.log(`Estudiante creado: ${studentId}`);

    // Subir foto en background si existe (esto parece ser para Express, ajusta según tu framework)
    if (file) {
      console.log('🔄 Subida de imagen iniciada para estudiante...');
      // Tu código de subida de archivo aquí...
    }

    // Paso 3: Vincular tutores al estudiante
    if (tutorIds.length > 0) {
      const studentTutorLinks = tutorIds.map(tutorId => ({
        studentid: studentId,
        tutorid: tutorId
      }));

      const { error: linkError } = await supabase
        .from('student_tutors')
        .insert(studentTutorLinks);
      
      if (linkError) {
        console.error('Error vinculando tutores:', linkError);
        throw linkError;
      }
      console.log(`Tutores vinculados: ${tutorIds.join(', ')}`);
    }

    // Paso 4: Insertar datos académicos
    const cleanAcademicData = {
      studentid: studentId
    };
    
    for (const [key, value] of Object.entries(academicData)) {
      cleanAcademicData[key.trim()] = cleanValue(value);
    }

    console.log('Insertando datos académicos:', cleanAcademicData);
    const { error: academicError } = await supabase
      .from('academic_data')
      .insert([cleanAcademicData]);
    
    if (academicError) {
      console.error('Error insertando datos académicos:', academicError);
      throw academicError;
    }

    // Paso 5: Insertar matrícula (student_tuitions)
    const cleanTuitionData = {
      studentid: studentId
    };
    
    for (const [key, value] of Object.entries(tuitionData)) {
      cleanTuitionData[key.trim()] = cleanValue(value);
    }

    console.log('Insertando datos de matrícula:', cleanTuitionData);
    const { data: insertedTuition, error: tuitionError } = await supabase
      .from('student_tuitions')
      .insert([cleanTuitionData])
      .select('student_tuitionid')
      .single();
    
    if (tuitionError) {
      console.error('Error insertando matrícula:', tuitionError);
      throw tuitionError;
    }
    const studentTuitionId = insertedTuition.student_tuitionid;
    console.log(`Matrícula creada: ${studentTuitionId}`);

    // Paso 6: Insertar usuario (opcional)
    let userId = null;
    if (user && user.user_name && user.password) {
      const cleanUser = {
        user_type: 'student',
        studentID: studentId
      };
      
      for (const [key, value] of Object.entries(user)) {
        cleanUser[key.trim()] = cleanValue(value);
      }

      console.log('Insertando usuario:', cleanUser);
      const { data: insertedUser, error: userError } = await supabase
        .from('users')
        .insert([cleanUser])
        .select('userid')
        .single();
      
      if (userError) {
        console.error('Error insertando usuario:', userError);
        throw userError;
      }
      userId = insertedUser.userid;
      console.log(`Usuario creado: ${userId}`);
    }

    // Retornar IDs principales para confirmación
    return {
      studentId,
      tutorIds,
      studentTuitionId,
      userId,
      message: 'Estudiante creado exitosamente'
    };
  } catch (err) {
    console.error('addNewStudentComplete error completo:', err);
    throw err;
  }
}

/// updatestudentcomplete
export async function updateStudentCompleteById(
  studentId,
  { student, file, tutors = [], academicData, tuitionData, user }
) {
  try {
    const cleanValue = (value) => {
      if (value === null || value === undefined) return null;
      if (typeof value === "string") return value.trim();
      return value;
    };

    // -------------------------------------------------------------
    // LIMPIAR DATOS
    // -------------------------------------------------------------
    const cleanStudent = {};
    for (const [key, value] of Object.entries(student)) {
      cleanStudent[key.trim()] = cleanValue(value);
    }

    // -------------------------------------------------------------
    // 1. ACTUALIZAR ESTUDIANTE
    // -------------------------------------------------------------
    const { error: studentUpdateError } = await supabase
      .from("students")
      .update(cleanStudent)
      .eq("studentid", studentId);

    if (studentUpdateError) throw studentUpdateError;

    // Subida de imagen si aplica
    if (file) {
      console.log("🔄 Subiendo nueva imagen...");
      // Tu lógica de subida aquí...
    }

    // -------------------------------------------------------------
    // 2. PROCESAR TUTORES
    // -------------------------------------------------------------
    const tutorIds = [];
    const tutorsResult = []; // <- Para enviar los datos reales actualizados

    for (const tutor of tutors) {
      const cleanTutor = {};
      for (const [key, value] of Object.entries(tutor)) {
        cleanTutor[key.trim()] = cleanValue(value);
      }

      let tutorId = cleanTutor.tutorid || null;

      // Buscar tutor por cédula si no trae ID
      if (!tutorId && cleanTutor.identification_card) {
        const { data, error } = await supabase
          .from("tutors")
          .select("tutorid")
          .eq("identification_card", cleanTutor.identification_card)
          .single();

        if (error && error.code !== "PGRST116") throw error;
        if (data) tutorId = data.tutorid;
      }

      // Actualizar tutor
      if (tutorId) {
        const { error: updateError } = await supabase
          .from("tutors")
          .update(cleanTutor)
          .eq("tutorid", tutorId);

        if (updateError) throw updateError;
      } else {
        // Crear tutor nuevo
        const { data: newTutor, error: insertError } = await supabase
          .from("tutors")
          .insert([cleanTutor])
          .select("*")
          .single();

        if (insertError) throw insertError;

        tutorId = newTutor.tutorid;
        tutorsResult.push(newTutor);
      }

      // Guardar ID
      tutorIds.push(tutorId);

      // Obtener tutor actualizado para retorno
      const { data: tutorUpdated } = await supabase
        .from("tutors")
        .select("*")
        .eq("tutorid", tutorId)
        .single();

      tutorsResult.push(tutorUpdated);
    }

    // -------------------------------------------------------------
    // 3. RECONSTRUIR RELACIONES TUTORES–ESTUDIANTE
    // -------------------------------------------------------------
    await supabase.from("student_tutors").delete().eq("studentid", studentId);

    if (tutorIds.length > 0) {
      const links = tutorIds.map((tid) => ({
        studentid: studentId,
        tutorid: tid,
      }));

      const { error } = await supabase.from("student_tutors").insert(links);
      if (error) throw error;
    }

    // -------------------------------------------------------------
    // 4. ACTUALIZAR DATOS ACADÉMICOS
    // -------------------------------------------------------------
    const cleanAcademicData = {};
    for (const [key, value] of Object.entries(academicData)) {
      cleanAcademicData[key.trim()] = cleanValue(value);
    }

    const { data: academicUpdated, error: academicUpdateError } = await supabase
      .from("academic_data")
      .update(cleanAcademicData)
      .eq("studentid", studentId)
      .select("*")
      .single();

    if (academicUpdateError) throw academicUpdateError;

    // -------------------------------------------------------------
    // 5. ACTUALIZAR MATRÍCULA
    // -------------------------------------------------------------
    const cleanTuitionData = {};
    for (const [key, value] of Object.entries(tuitionData)) {
      cleanTuitionData[key.trim()] = cleanValue(value);
    }

    const { data: tuitionUpdated, error: tuitionUpdateError } = await supabase
      .from("student_tuitions")
      .update(cleanTuitionData)
      .eq("studentid", studentId)
      .select("*")
      .single();

    if (tuitionUpdateError) throw tuitionUpdateError;

    // -------------------------------------------------------------
    // 6. ACTUALIZAR USUARIO (OPCIONAL)
    // -------------------------------------------------------------
    let userUpdated = null;

    if (user) {
      const cleanUser = {};
      for (const [key, value] of Object.entries(user)) {
        cleanUser[key.trim()] = cleanValue(value);
      }

      const { data, error: userError } = await supabase
        .from("users")
        .update(cleanUser)
        .eq("studentID", studentId)
        .select("*")
        .single();

      if (userError) throw userError;

      userUpdated = data;
    }

    // -------------------------------------------------------------
    // 7. TRAER ESTUDIANTE ACTUALIZADO
    // -------------------------------------------------------------
    const { data: studentUpdated } = await supabase
      .from("students")
      .select("*")
      .eq("studentid", studentId)
      .single();

    // -------------------------------------------------------------
    // 8. RETORNO COMPLETO
    // -------------------------------------------------------------
    return {
      message: "Estudiante actualizado exitosamente",
      student: studentUpdated,
      academic_data: academicUpdated,
      tuition_data: tuitionUpdated,
      tutors: tutorsResult,
      tutorIds,
      user: userUpdated,
      studentId
    };

  } catch (err) {
    console.error("updateStudentCompleteById error:", err);
    throw err;
  }
}
/// obtener toda la info
// services/studentsService.js
export async function getStudentCompleteById(studentId) {
  try {
    // 1. Traer estudiante
    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("*")
      .eq("studentid", studentId)
      .single();
    if (studentError) throw studentError;

    // 2. Traer tutores relacionados
    const { data: tutorsData, error: tutorsError } = await supabase
      .from("student_tutors")
      .select("tutorid, tutors(*)")
      .eq("studentid", studentId);
    if (tutorsError) throw tutorsError;

    const tutors = tutorsData.map(t => t.tutors);

    // 3. Traer datos académicos
    const { data: academicData, error: academicError } = await supabase
      .from("academic_data")
      .select("*")
      .eq("studentid", studentId)
      .single();
    if (academicError) throw academicError;

    // 4. Traer matrícula
    const { data: tuitionData, error: tuitionError } = await supabase
      .from("student_tuitions")
      .select("*")
      .eq("studentid", studentId)
      .single();
    if (tuitionError) throw tuitionError;

    // 5. Traer usuario (opcional)
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("*")
      .eq("studentID", studentId)
      .single();
    if (userError && userError.code !== "PGRST116") throw userError;

    return {
      student,
      tutors,
      academicData,
      tuitionData,
      user: userData || null
    };
  } catch (err) {
    console.error("getStudentCompleteById error:", err);
    throw err;
  }
}

export async function ChangeStatusStudent(studentid) {
  try {
    const { data, error } = await supabase
      .from("students")
      .select("status")
      .eq("studentid", studentid)
      .single();

    if (error || !data) {
      return { success: false, message: "Estudiante no encontrado" };
    }

    const newStatus = !data.status;

    // 2. Actualizar el estado
    const { error: updateError } = await supabase
      .from("students")
      .update({ status: newStatus })
      .eq("studentid", studentid);

    if (updateError) {
      return { success: false, message: "No se pudo actualizar el estado" };
    }

    return {
      success: true,
      message: "Estado actualizado correctamente",
      newStatus,
    };

  } catch (err) {
    console.error("Error en ChangeStatusStudent:", err);
    return { success: false, message: "Error interno del servidor" };
  }
}


export async function getFullStudentData(studentId) {
  try {
    // Llamar a la función PostgreSQL usando RPC (Remote Procedure Call)
    const { data, error } = await supabase
      .rpc('get_full_student_data', { 
        p_studentid: studentId 
      });

    if (error) {
      console.error('Error llamando a get_full_student_data:', error);
      throw error;
    }

    // Si no se encuentra el estudiante
    if (!data || data.error) {
      return {
        error: true,
        message: data?.message || 'Estudiante no encontrado',
        studentid: studentId
      };
    }

    return data;
  } catch (err) {
    console.error('Error en getFullStudentData:', err);
    throw err;
  }
}