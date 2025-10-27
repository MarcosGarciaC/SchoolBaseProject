// services/schoolGradesClass.js
import supabase from '../config/db.js'

const TABLE = 'level_classes'
const PK = 'level_classesid'

export async function getAllSchoolGradesClasses() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getSchoolGradesClassById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addSchoolGradesClass(schoolGradesClass) {
  const { data, error } = await supabase.from(TABLE).insert([schoolGradesClass])
  if (error) throw error
  return data
}

export async function updateSchoolGradesClass(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteSchoolGradesClass(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
//obtener los grados con sus clases //postdata 2 nose si este servicio aun se puede usar
//pero se necesita actualizar 
export async function getGradesWithClasses() {
  const { data, error } = await supabase
    .from('school_grades')
    .select(`
      school_gradeID,
      grade,
      level,
      montly_tuition,
      school_grades_classes (
        school_grades_classesID,
        grade_classes (
          grade_classesID,
          class_name,
          class_description
        )
      )
    `);

  if (error) {
    throw new Error(`Error fetching grades with classes: ${error.message}`);
  }

  const gradesWithClasses = data
    .filter(grade => grade.school_grades_classes?.length > 0)
    .map(grade => {
      const classes = grade.school_grades_classes.map(gc => {
        // 🔹 Normalizamos saltos de línea (\r\n, \r o \n) y limpiamos texto
        const cleanName = (gc.grade_classes.class_name || '')
          .replace(/[\r\n]+/g, ', ')  // reemplaza \r, \n o \r\n por coma
          .replace(/\s*,\s*/g, ', ')  // limpia espacios alrededor de comas
          .replace(/,+/g, ',')        // evita comas duplicadas
          .trim();

        const cleanDesc = (gc.grade_classes.class_description || '')
          .replace(/[\r\n]+/g, ', ')
          .replace(/\s*,\s*/g, ', ')
          .replace(/,+/g, ',')
          .trim();

        return {
          classID: gc.grade_classes.grade_classesID,
          className: cleanName,
          classDescription: cleanDesc
        };
      });

      return {
        gradeID: grade.school_gradeID,
        grade: grade.grade,
        level: grade.level,
        montlyTuition: grade.montly_tuition,
        classes
      };
    });

  return gradesWithClasses;
}

//Servicio para obtener las clases y las notas por medio de level classesID es decir id de los grados 
export async function getClassesAndGradesByLevelAndStudent(school_levelid, studentid) {
  try {
    const { data, error } = await supabase
      .from('level_classes')
      .select(`
        level_classesid,
        class_name,
        class_description,
        grades!inner (
          grade,
          evaluation_type,
          feedback,
          student_tuitions!inner (
            studentid,
            school_levelid
          )
        )
      `)
      .eq('grades.student_tuitions.school_levelid', school_levelid)
      .eq('grades.student_tuitions.studentid', studentid);

    if (error) {
      console.error('Error fetching classes and grades:', {
        error,
        school_levelid,
        studentid,
      });
      throw error;
    }

    if (!data || data.length === 0) {
      console.warn('No se encontraron datos en la consulta.', {
        school_levelid,
        studentid,
        query: 'getClassesAndGradesByLevelAndStudent',
      });
      return [];
    }

    const processed = data.flatMap(lc =>
      lc.grades.map(g => ({
        level_classesid: lc.level_classesid,
        class_name: lc.class_name,
        class_description: lc.class_description,
        grade: g.grade,
        evaluation_type: g.evaluation_type,
        feedback: g.feedback,
        studentid: g.student_tuitions.studentid,
        school_levelid: g.student_tuitions.school_levelid,
      }))
    );

    return processed;
  } catch (err) {
    console.error('Error in getClassesAndGradesByLevelAndStudent:', {
      error: err,
      school_levelid,
      studentid,
    });
    throw err;
  }
}




