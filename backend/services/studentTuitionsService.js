// services/studentTuition.js
import supabase from '../config/db.js'
// se necesita actualizar 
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
       first_name,
        middle_name,
        first_lastname,
        second_lastname,
        gender,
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

// este servicio lo que hace es traer todos los grados y sus estudiantes que contienen 
export async function getStudentsWithAcademicGrades() {
  const { data, error } = await supabase
    .from('students_table')
    .select(`
      studentID,
      first_name,
      middle_name,
      first_lastname,
     second_lastname,
     gender,
      status,
      student_tuitions (
        tuitionID,
        school_gradeID,
        school_grades (
          school_gradeID,
          grade,
          level
        )
      )
    `);

  if (error) throw error;

  // Objeto para agrupar por grado
  const gradesMap = {};

  data.forEach(student => {
    const tuitions = student.student_tuitions || [];

    tuitions.forEach(tuition => {
      const gradeInfo = tuition.school_grades;
      if (!gradeInfo) return;

      const gradeID = gradeInfo.school_gradeID;
      if (!gradesMap[gradeID]) {
        gradesMap[gradeID] = {
          schoolGradeID: gradeID,
          grade: gradeInfo.grade,
          level: gradeInfo.level,
          students: []
        };
      }

      gradesMap[gradeID].students.push({
        studentID: student.studentID,
        first_name: student.first_name,
        middle_name:student.middle_name,
        first_lastname:student.first_lastname,
        second_lastname: student.second_lastname,
        gender:student.gender,
        status: student.status
      });
    });
  });

  // Convertir el mapa en un arreglo ordenado por nivel y grado
  const result = Object.values(gradesMap).sort((a, b) => {
    if (a.level === b.level) return a.grade.localeCompare(b.grade);
    return a.level.localeCompare(b.level);
  });

  return result;
}

// esto obtiene todos los estudiantes que tengan algun tipo de descuento
export async function getStudentsWithDiscounts() {
  const { data, error } = await supabase
    .from('students_table')
    .select(`
      studentID,
      first_name,
     middle_name,
     first_lastname,
      second_lastname,
      gender,
      photo,
      status,
      student_tuitions (
        tuitions (
          discount (
            discountID,
            Type,
            percent
          )
        )
      )
    `);

  if (error) throw error;

  
  const studentsWithDiscounts = data
    .map(student => {
      const discounts =
        student.student_tuitions?.flatMap(tuition =>
          tuition.tuitions?.discount ? [tuition.tuitions.discount] : []
        ) || [];

      return {
        studentID: student.studentID,
        first_name: student.first_name,
        middle_name:student.middle_name,
        first_lastname:student.first_lastname,
        second_lastname: student.second_lastname,
        gender:student.gender,
        photo: student.photo,
        status: student.status,
        discounts
      };
    })
    .filter(student => student.discounts.length > 0); 

  return studentsWithDiscounts;
}


