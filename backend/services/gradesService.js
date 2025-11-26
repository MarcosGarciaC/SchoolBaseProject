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

  // 3️⃣ Obtener todas las notas de los estudiantes válidos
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

  // 4️⃣ Reproducir la lógica del SQL proporcionado en JS:
  // - Calcular average por student/class/evaluative_cut (grade_totals)
  // - Calcular annual_average por student/class (average de los average_grade)
  // - Pivotear por materia dejando columnas 'I P','II P','III P','IV P' y annual_average

  // Mapa de student_tuitionid -> tuition (para obtener studentid y tuition_date)
  const tuitionById = new Map();
  filteredTuitions.forEach(t => tuitionById.set(t.student_tuitionid, t));

  // 1) Agregar sum/count por studentid|level_classesid|evaluative_cut
  const totals = new Map(); // key -> { sum, count, studentid, level_classesid, class_name, evaluative_cut }

  for (const g of grades) {
    if (g.grade == null) continue;
    const tuition = tuitionById.get(g.student_tuitionid);
    if (!tuition) continue; // seguridad
    const studentid = tuition.studentid;
    const key = `${studentid}|${g.level_classesid}|${g.evaluative_cut}`;
    const entry = totals.get(key) || { sum: 0, count: 0, studentid, level_classesid: g.level_classesid, class_name: g.level_classes?.class_name || null, evaluative_cut: g.evaluative_cut };
    entry.sum += Number(g.grade);
    entry.count += 1;
    totals.set(key, entry);
  }

  // 2) Convertir totals a grade_totals con average
  const gradeTotals = []; // { studentid, student_name, level_classesid, class_name, evaluative_cut, average_grade }
  for (const [k, v] of totals.entries()) {
    const avg = v.count > 0 ? Number((v.sum / v.count).toFixed(2)) : 0;
    // student_name: concat from tuition -> students
    const sampleTuition = filteredTuitions.find(t => t.studentid === v.studentid);
    const stu = sampleTuition?.students || {};
    const student_name = `${stu.first_name || ''} ${stu.middle_name || ''} ${stu.last_name || ''} ${stu.second_last_name || ''}`.trim();
    gradeTotals.push({ studentid: v.studentid, student_name, level_classesid: v.level_classesid, class_name: v.class_name, evaluative_cut: v.evaluative_cut, average_grade: avg });
  }

  // 3) annual_averages: average of the average_grade per studentid+level_classesid
  const annualMap = new Map(); // key studentid|level_classesid -> { sumAvg, countAvg }
  for (const gt of gradeTotals) {
    const k = `${gt.studentid}|${gt.level_classesid}`;
    const cur = annualMap.get(k) || { sumAvg: 0, countAvg: 0 };
    cur.sumAvg += Number(gt.average_grade);
    cur.countAvg += 1;
    annualMap.set(k, cur);
  }

  const annualAverages = new Map(); // same key -> annual_average
  for (const [k, v] of annualMap.entries()) {
    const aa = v.countAvg > 0 ? Number((v.sumAvg / v.countAvg).toFixed(2)) : 0;
    annualAverages.set(k, aa);
  }

  // 4) Pivot: build per-student report structure similar to previous return shape
  const reportsByStudentTuition = filteredTuitions.map(tuition => {
    const studentid = tuition.studentid;
    const stu = tuition.students || {};
    const studentKeyPrefix = `${studentid}|`;

    // find all gradeTotals entries for this student
    const entries = gradeTotals.filter(gt => gt.studentid === studentid);

    const classMap = {};
    for (const e of entries) {
      const cname = e.class_name || `Class ${e.level_classesid}`;
      if (!classMap[cname]) classMap[cname] = { 'I P': null, 'II P': null, 'III P': null, 'IV P': null, annual_average: null };
      classMap[cname][e.evaluative_cut] = e.average_grade;
      const aaKey = `${e.studentid}|${e.level_classesid}`;
      classMap[cname].annual_average = annualAverages.has(aaKey) ? annualAverages.get(aaKey) : classMap[cname].annual_average;
    }

    return {
      student: stu,
      student_tuitionid: tuition.student_tuitionid,
      tuition_date: tuition.tuition_date,
      report: classMap
    };
  });

  return reportsByStudentTuition;
}
