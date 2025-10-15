// services/schoolGradesClass.js
import supabase from '../config/db.js'

const TABLE = 'school_grades_classes'
const PK = 'school_grades_classesID'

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
//obtener los grados con sus clases 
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
      const classes = grade.school_grades_classes.map(gc => ({
        classID: gc.grade_classes.grade_classesID,
        className: gc.grade_classes.class_name,
        classDescription: gc.grade_classes.class_description
      }));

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

