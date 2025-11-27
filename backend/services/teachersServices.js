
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

// --- REPORTE DE ASISTENCIAS ---
export async function getAttendanceReport(levelClassId) {
  try {
    console.log('🔍 getAttendanceReport llamado con levelClassId:', levelClassId);
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    // Primero obtener información de la clase
    const { data: classData, error: classError } = await supabase
      .from('level_classes')
      .select(`
        level_classesid,
        class_name,
        school_levels (
          school_levelid,
          grade,
          level,
          teacherid,
          teachers (
            first_name,
            middle_name,
            last_name,
            second_last_name
          )
        )
      `)
      .eq('level_classesid', levelClassId)
      .single();

    if (classError) {
      console.error('❌ Error en consulta de clase:', classError);
      throw classError;
    }

    if (!classData) {
      throw new Error('Clase no encontrada');
    }

    if (!classData.school_levels) {
      throw new Error('No se encontró información del nivel escolar para esta clase');
    }

    const schoolLevelId = classData.school_levels.school_levelid;
    
    if (!schoolLevelId) {
      throw new Error('school_levelid no está definido en los datos de la clase');
    }

    // Obtener estudiantes activos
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
          status
        )
      `)
      .eq('school_levelid', schoolLevelId)
      .eq('scholarship', false);

    if (studentsError) {
      console.error('❌ Error en consulta de estudiantes:', studentsError);
      throw studentsError;
    }

    const activeStudents = studentsData.filter(item => 
      item.students && item.students.status === true
    );

    // Obtener asistencias del último mes
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const formattedDate = oneMonthAgo.toISOString().split('T')[0];

    const studentTuitionIds = activeStudents.map(st => st.student_tuitionid);

    const { data: assistancesData, error: assistancesError } = await supabase
      .from('assistances')
      .select(`
        student_tuitionid,
        assistance_date,
        status
      `)
      .in('student_tuitionid', studentTuitionIds)
      .gte('assistance_date', formattedDate)
      .order('assistance_date', { ascending: false });

    if (assistancesError) {
      console.error('❌ Error en consulta de asistencias:', assistancesError);
      throw assistancesError;
    }

    // Procesar datos de asistencia
    const reportData = activeStudents.map(studentTuition => {
      const student = studentTuition.students;
      const studentAssistances = assistancesData?.filter(a => 
        a.student_tuitionid === studentTuition.student_tuitionid
      ) || [];

      const totalAssistances = studentAssistances.length;
      const presentAssistances = studentAssistances.filter(a => a.status).length;
      const absenceCount = totalAssistances - presentAssistances;
      const attendancePercentage = totalAssistances > 0 ? 
        ((presentAssistances / totalAssistances) * 100).toFixed(1) : 0;

      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      return {
        fullName,
        totalAssistances,
        presentAssistances,
        absenceCount,
        attendancePercentage: `${attendancePercentage}%`,
        lastAttendance: studentAssistances[0]?.assistance_date || 'Sin registro'
      };
    });

    // Ordenar alfabéticamente
    reportData.sort((a, b) => a.fullName.localeCompare(b.fullName));

    const classInfo = {
      schoolName: 'Primer Templo Bíblico',
      className: classData.class_name,
      grade: classData.school_levels.grade,
      level: classData.school_levels.level,
      teacherName: [
        classData.school_levels.teachers.first_name,
        classData.school_levels.teachers.middle_name,
        classData.school_levels.teachers.last_name,
        classData.school_levels.teachers.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' '),
      reportPeriod: `Último mes (desde ${formattedDate})`,
      totalStudents: reportData.length,
      generatedDate: new Date().toLocaleDateString('es-ES')
    };

    console.log('✅ Reporte de asistencias generado exitosamente');
    return { classInfo, students: reportData };

  } catch (error) {
    console.error('❌ Error en getAttendanceReport:', error);
    throw error;
  }
}

// --- REPORTE DE NOTAS POR ASIGNACIONES ---
export async function getAssignmentGradesReport(levelClassId) {
  try {
    console.log('🔍 getAssignmentGradesReport llamado con levelClassId:', levelClassId);
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    const { data: classData, error: classError } = await supabase
      .from('level_classes')
      .select(`
        level_classesid,
        class_name,
        school_levels (
          school_levelid,
          grade,
          level,
          teachers (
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
    if (!classData.school_levels) throw new Error('No se encontró información del nivel escolar');

    const schoolLevelId = classData.school_levels.school_levelid;
    if (!schoolLevelId) throw new Error('school_levelid no está definido');

    // Obtener asignaciones de esta clase
    const { data: assignmentsData, error: assignmentsError } = await supabase
      .from('assignments')
      .select(`
        assignmentid,
        title,
        description,
        max_score,
        semester_cut
      `)
      .eq('level_classesid', levelClassId)
      .order('due_date', { ascending: false });

    if (assignmentsError) throw assignmentsError;

    // Obtener estudiantes activos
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
          status
        )
      `)
      .eq('school_levelid', schoolLevelId)
      .eq('scholarship', false);

    if (studentsError) throw studentsError;

    const activeStudents = studentsData.filter(item => 
      item.students && item.students.status === true
    );

    // Obtener calificaciones
    const studentTuitionIds = activeStudents.map(st => st.student_tuitionid);
    const assignmentIds = assignmentsData.map(a => a.assignmentid);
    
    const { data: gradesData, error: gradesError } = await supabase
      .from('grades')
      .select(`
        student_tuitionid,
        assignmentid,
        grade,
        grade_max,
        feedback
      `)
      .in('student_tuitionid', studentTuitionIds)
      .in('assignmentid', assignmentIds);

    if (gradesError) throw gradesError;

    // Procesar datos
    const reportData = activeStudents.map(studentTuition => {
      const student = studentTuition.students;
      const studentGrades = gradesData?.filter(g => 
        g.student_tuitionid === studentTuition.student_tuitionid
      ) || [];

      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      // Calcular promedio
      const validGrades = studentGrades.filter(g => g.grade !== null);
      const averageGrade = validGrades.length > 0 ? 
        (validGrades.reduce((sum, g) => sum + parseFloat(g.grade), 0) / validGrades.length).toFixed(1) : 'N/A';

      // Notas por asignación
      const assignmentGrades = assignmentsData.map(assignment => {
        const grade = studentGrades.find(g => g.assignmentid === assignment.assignmentid);
        return {
          assignment: assignment.title,
          grade: grade?.grade || 'N/A',
          maxScore: assignment.max_score,
          percentage: grade?.grade ? ((grade.grade / assignment.max_score) * 100).toFixed(1) + '%' : 'N/A'
        };
      });

      return {
        fullName,
        averageGrade,
        totalAssignments: assignmentsData.length,
        completedAssignments: validGrades.length,
        assignmentGrades
      };
    });

    // Ordenar alfabéticamente
    reportData.sort((a, b) => a.fullName.localeCompare(b.fullName));

    const classInfo = {
      schoolName: 'Primer Templo Bíblico',
      className: classData.class_name,
      grade: classData.school_levels.grade,
      level: classData.school_levels.level,
      teacherName: [
        classData.school_levels.teachers.first_name,
        classData.school_levels.teachers.middle_name,
        classData.school_levels.teachers.last_name,
        classData.school_levels.teachers.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' '),
      totalAssignments: assignmentsData.length,
      totalStudents: reportData.length,
      generatedDate: new Date().toLocaleDateString('es-ES')
    };

    return { 
      classInfo, 
      students: reportData,
      assignments: assignmentsData.map(a => ({
        title: a.title,
        description: a.description,
        maxScore: a.max_score,
        semester: a.semester_cut
      }))
    };

  } catch (error) {
    console.error('❌ Error en getAssignmentGradesReport:', error);
    throw error;
  }
}

// --- REPORTE DE NOTAS PROMEDIO ---
export async function getAverageGradesReport(levelClassId) {
  try {
    console.log('🔍 getAverageGradesReport llamado con levelClassId:', levelClassId);
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    const assignmentReport = await getAssignmentGradesReport(levelClassId);
    
    // Simplificar para solo promedios
    const simplifiedData = assignmentReport.students.map(student => ({
      fullName: student.fullName,
      averageGrade: student.averageGrade,
      completedAssignments: student.completedAssignments,
      totalAssignments: student.totalAssignments,
      completionRate: student.totalAssignments > 0 ? 
        ((student.completedAssignments / student.totalAssignments) * 100).toFixed(1) + '%' : '0%'
    }));

    // Ordenar por promedio (mayor a menor)
    simplifiedData.sort((a, b) => {
      if (a.averageGrade === 'N/A') return 1;
      if (b.averageGrade === 'N/A') return -1;
      return parseFloat(b.averageGrade) - parseFloat(a.averageGrade);
    });

    return {
      classInfo: assignmentReport.classInfo,
      students: simplifiedData
    };

  } catch (error) {
    console.error('❌ Error en getAverageGradesReport:', error);
    throw error;
  }
}

// --- REPORTE DE MEJORES ESTUDIANTES ---
export async function getTopStudentsReport(levelClassId, topCount = 10) {
  try {
    console.log('🔍 getTopStudentsReport llamado con levelClassId:', levelClassId);
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    const averageReport = await getAverageGradesReport(levelClassId);
    
    // Filtrar solo estudiantes con promedio válido y tomar los mejores
    const topStudents = averageReport.students
      .filter(student => student.averageGrade !== 'N/A')
      .slice(0, topCount);

    return {
      classInfo: averageReport.classInfo,
      students: topStudents,
      criteria: 'Mejores promedios académicos'
    };

  } catch (error) {
    console.error('❌ Error en getTopStudentsReport:', error);
    throw error;
  }
}