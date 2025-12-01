// services/grade.js
import supabase from '../config/db.js'

const TABLE = 'grades'
const PK = 'gradeid'

// === EXISTENTES ===

export async function getAllGrades() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getGradeById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addGrade(grade) {
  const { data, error } = await supabase.from(TABLE).insert([grade])
  if (error) throw error
  return data
}

export async function updateGrade(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteGrade(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

export async function getStudentsWithGradesByAssignment(level_classesid, assignmentid) {
  const currentYear = new Date().getFullYear();
  const startOfYear = `${currentYear}-01-01`;
  const endOfYear = `${currentYear + 1}-01-01`;
  // Aceptar strings numéricos
  const classIdNum = Number(level_classesid);
  if (Number.isNaN(classIdNum)) {
    throw new Error('level_classesid must be a number');
  }

  // 0️⃣ Resolver school_levelid a partir del level_classesid (si existe)
  const { data: classRow, error: classErr } = await supabase
    .from('level_classes')
    .select('level_classesid, school_levelid, class_name')
    .eq('level_classesid', classIdNum)
    .single();

  if (classErr) throw classErr;
  const schoolLevelIdForClass = classRow?.school_levelid;

  // 1️⃣ Obtener student_tuitions SOLO del año actual (filtrando por school_levelid)
  const { data: studentTuitions, error: studentTuitionsError } = await supabase
    .from('student_tuitions')
    .select(`
      student_tuitionid,
      tuition_date,
      studentid,
      students (
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        code_MINED
      )
    `)
    .eq('school_levelid', schoolLevelIdForClass)
    .gte("tuition_date", startOfYear)
    .lt("tuition_date", endOfYear)
    .order("tuition_date", { ascending: false }); // importante para tomar la última matrícula

  if (studentTuitionsError) throw studentTuitionsError;
  if (!studentTuitions || studentTuitions.length === 0) return [];

  // 2️⃣ Tomar SOLO la última matrícula por estudiante
  const latestMap = new Map();
  for (const t of studentTuitions) {
    if (!latestMap.has(t.studentid)) {
      latestMap.set(t.studentid, t);
    }
  }

  const filteredTuitions = Array.from(latestMap.values());

  // IDs de los student_tuitionid válidos para este año
  const validTuitionIds = filteredTuitions.map(t => t.student_tuitionid);

  // 3️⃣ Obtener las notas de esa tarea SOLO para estudiantes del año actual
  const { data: grades, error: gradesError } = await supabase
    .from('grades')
    .select('*')
    .eq('level_classesid', level_classesid)
    .eq('assignmentid', assignmentid)
    .in('student_tuitionid', validTuitionIds);

  if (gradesError) throw gradesError;

  // 4️⃣ Asociar notas a cada estudiante
  const result = filteredTuitions.map((tuition) => {
    const studentGrades = grades.filter(
      (g) => g.student_tuitionid === tuition.student_tuitionid
    );

    return {
      student_tuitionid: tuition.student_tuitionid,
      student: tuition.students,
      tuition_date: tuition.tuition_date,
      grades: studentGrades.length ? studentGrades : [],
    };
  });

  return result;
}

// === NUEVO SERVICIO: Boletín de notas por estudiante ===

export async function getStudentReportCards(schoolLevelId) {
  const currentYear = new Date().getFullYear();
  const startOfYear = `${currentYear}-01-01`;
  const endOfYear = `${currentYear + 1}-01-01`;

  // 1️⃣ Obtener student_tuitions SOLO del año actual
  const { data: studentTuitions, error: tuitionError } = await supabase
    .from('student_tuitions')
    .select(`
      student_tuitionid,
      tuition_date,
      studentid,
      students (
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name
      )
    `)
    .eq('school_levelid', schoolLevelId)
    .gte('tuition_date', startOfYear)
    .lt('tuition_date', endOfYear)
    .order('tuition_date', { ascending: false });

  if (tuitionError) throw tuitionError;
  if (!studentTuitions || studentTuitions.length === 0) return [];

  // 2️⃣ Tomar SOLO la última matrícula por estudiante
  const latestMap = new Map();
  for (const t of studentTuitions) {
    if (!latestMap.has(t.studentid)) {
      latestMap.set(t.studentid, t);
    }
  }
  const filteredTuitions = Array.from(latestMap.values());
  const validTuitionIds = filteredTuitions.map(t => t.student_tuitionid);

  // 3️⃣ Obtener todas las notas del año actual para las matrículas válidas
  const { data: grades, error: gradesError } = await supabase
    .from('grades')
    .select(`
      gradeid,
      grade,
      evaluative_cut,
      level_classesid,
      student_tuitionid,
      level_classes (level_classesid, class_name)
    `)
    .in('student_tuitionid', validTuitionIds);

  if (gradesError) throw gradesError;

  // Mapa de student_tuitionid -> tuition (para obtener studentid)
  const tuitionById = new Map();
  filteredTuitions.forEach(t => tuitionById.set(t.student_tuitionid, t));

  // 4️⃣ Calcular SUMAS por estudiante/materia/parcial (no promedios)
  const gradeSums = []; // { studentid, student_name, level_classesid, class_name, evaluative_cut, sum_grade }
  
  // Agrupar por studentid + level_classesid + evaluative_cut
  const gradeGroups = new Map();
  
  for (const grade of grades) {
    if (grade.grade == null) continue;
    
    const tuition = tuitionById.get(grade.student_tuitionid);
    if (!tuition) continue;
    
    const studentid = tuition.studentid;
    const key = `${studentid}|${grade.level_classesid}|${grade.evaluative_cut}`;
    
    if (!gradeGroups.has(key)) {
      gradeGroups.set(key, {
        studentid,
        level_classesid: grade.level_classesid,
        class_name: grade.level_classes?.class_name || `Class ${grade.level_classesid}`,
        evaluative_cut: grade.evaluative_cut,
        sum: 0,
        count: 0
      });
    }
    
    const group = gradeGroups.get(key);
    group.sum += Number(grade.grade);
    group.count += 1;
  }

  // Preparar datos de sumas
  for (const [key, group] of gradeGroups.entries()) {
    const sum_grade = Number(group.sum.toFixed(2));
    
    // Obtener nombre del estudiante
    const sampleTuition = filteredTuitions.find(t => t.studentid === group.studentid);
    const stu = sampleTuition?.students || {};
    const student_name = `${stu.first_name || ''} ${stu.middle_name || ''} ${stu.last_name || ''} ${stu.second_last_name || ''}`.replace(/\s+/g, ' ').trim();
    
    gradeSums.push({
      studentid: group.studentid,
      student_name,
      level_classesid: group.level_classesid,
      class_name: group.class_name,
      evaluative_cut: group.evaluative_cut,
      sum_grade,
      total_grades: group.count // Para referencia
    });
  }

  // 5️⃣ Calcular promedios anuales (average de las sumas de los parciales)
  const annualAverages = new Map();
  const studentClassGroups = new Map();
  
  for (const gs of gradeSums) {
    const key = `${gs.studentid}|${gs.level_classesid}`;
    
    if (!studentClassGroups.has(key)) {
      studentClassGroups.set(key, {
        studentid: gs.studentid,
        level_classesid: gs.level_classesid,
        class_name: gs.class_name,
        partial_sums: [],
        total_sum: 0,
        partials_count: 0
      });
    }
    
    const group = studentClassGroups.get(key);
    group.partial_sums.push(gs.sum_grade);
    group.total_sum += gs.sum_grade;
    group.partials_count += 1;
  }
  
  // Calcular promedio anual: suma de todos los parciales ÷ cantidad de parciales con notas
  for (const [key, group] of studentClassGroups.entries()) {
    const annual_average = group.partials_count > 0 ? 
      Number((group.total_sum / group.partials_count).toFixed(2)) : 0;
    annualAverages.set(key, annual_average);
  }

  // 6️⃣ Construir reporte final
  const reportsByStudent = [];
  
  for (const tuition of filteredTuitions) {
    const studentid = tuition.studentid;
    const stu = tuition.students || {};
    
    // Filtrar gradeSums para este estudiante
    const studentSums = gradeSums.filter(gs => gs.studentid === studentid);
    
    const classMap = {};
    
    // Organizar por materia
    for (const gradeSum of studentSums) {
      const className = gradeSum.class_name;
      
      if (!classMap[className]) {
        classMap[className] = { 
          'I P': null, 
          'II P': null, 
          'III P': null, 
          'IV P': null, 
          annual_average: null 
        };
      }
      
      // Asignar SUMA al parcial correspondiente (no promedio)
      classMap[className][gradeSum.evaluative_cut] = gradeSum.sum_grade;
      
      // Calcular/actualizar promedio anual
      const annualKey = `${studentid}|${gradeSum.level_classesid}`;
      classMap[className].annual_average = annualAverages.get(annualKey) || null;
    }
    
    // Para materias que tienen promedio anual pero no necesariamente todos los parciales
    const studentClassKeys = Array.from(studentClassGroups.keys())
      .filter(k => k.startsWith(`${studentid}|`));
    
    for (const key of studentClassKeys) {
      const group = studentClassGroups.get(key);
      if (!classMap[group.class_name]) {
        classMap[group.class_name] = { 
          'I P': null, 
          'II P': null, 
          'III P': null, 
          'IV P': null, 
          annual_average: annualAverages.get(key) 
        };
      } else {
        classMap[group.class_name].annual_average = annualAverages.get(key);
      }
    }
    
    reportsByStudent.push({
      student: {
        studentid: stu.studentid,
        first_name: stu.first_name,
        middle_name: stu.middle_name,
        last_name: stu.last_name,
        second_last_name: stu.second_last_name,
        full_name: `${stu.first_name || ''} ${stu.middle_name || ''} ${stu.last_name || ''} ${stu.second_last_name || ''}`.replace(/\s+/g, ' ').trim()
      },
      student_tuitionid: tuition.student_tuitionid,
      tuition_date: tuition.tuition_date,
      report: classMap
    });
  }

  return reportsByStudent;
}