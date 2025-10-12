// services/studentTuition.js
import supabase from '../config/db.js'

const TABLE = 'student_tuitions'
const PK = 'student_tuitionID'

export async function getAllStudentTuitions() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getStudentTuitionById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addStudentTuition(studentTuition) {
  const { data, error } = await supabase.from(TABLE).insert([studentTuition])
  if (error) throw error
  return data
}

export async function updateStudentTuition(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteStudentTuition(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
//este servicio obtiene los estudiantes y las notas 
export async function getStudentsWithGrades() {
 
  const { data: studentTuitions, error: stError } = await supabase
    .from('student_tuitions')
    .select(`
      student_tuitionID,
      studentID,
      tuitionID,
      school_gradeID,
      students_table (
        studentID,
        full_name,
        phone_number,
        photo
      )
    `);
  if (stError) throw stError;

  
  const { data: gradesData, error: gError } = await supabase
    .from('grades')
    .select(`
      gradeID,
      tuitionID,
      grade_classesID,
      evaluation_type,
      grade,
      feedback,
      grade_classes (
        grade_classesID,
        class_name,
        class_description
      )
    `);
  if (gError) throw gError;

 
  const { data: finalGradesData, error: fgError } = await supabase
    .from('final_class_grade')
    .select(`
      final_class_gradeID,
      tuitionID,
      grade_classesID,
      final_grade
    `);
  if (fgError) throw fgError;


  const tuitionGradesMap = new Map();
  gradesData.forEach(gradeRow => {
    const tuitionID = gradeRow.tuitionID;
    if (!tuitionGradesMap.has(tuitionID)) {
      tuitionGradesMap.set(tuitionID, []);
    }
    const grade = {
      gradeID: gradeRow.gradeID,
      grade_classesID: gradeRow.grade_classesID,
      evaluation_type: gradeRow.evaluation_type,
      grade: gradeRow.grade,
      feedback: gradeRow.feedback,
      class: gradeRow.grade_classes 
    };
    tuitionGradesMap.get(tuitionID).push(grade);
  });

  
  const tuitionFinalMap = new Map();
  finalGradesData.forEach(finalRow => {
    const tuitionID = finalRow.tuitionID;
    if (!tuitionFinalMap.has(tuitionID)) {
      tuitionFinalMap.set(tuitionID, []);
    }
    tuitionFinalMap.get(tuitionID).push({
      final_class_gradeID: finalRow.final_class_gradeID,
      grade_classesID: finalRow.grade_classesID,
      final_grade: finalRow.final_grade
    });
  });

 
  const studentsMap = new Map();
  studentTuitions.forEach(row => {
    const student = row.students_table;
    const tuitionID = row.tuitionID;
    if (student) {
      if (!studentsMap.has(student.studentID)) {
        studentsMap.set(student.studentID, {
          ...student,
          tuitions: []
        });
      }
      const tuition = {
        student_tuitionID: row.student_tuitionID,
        tuitionID,
        school_gradeID: row.school_gradeID,
        grades: tuitionGradesMap.get(tuitionID) || [],
        final_grades: tuitionFinalMap.get(tuitionID) || []
      };
      studentsMap.get(student.studentID).tuitions.push(tuition);
    }
  });

  return Array.from(studentsMap.values());
}