import supabase from '../config/db.js'

const TABLE = 'students_table'
const PK = 'studentID'

export async function getAllStudents() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getStudentById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addStudent(student) {
  const { data, error } = await supabase.from(TABLE).insert([student])
  if (error) throw error
  return data
}

export async function updateStudent(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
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
export async function getStudentsWithAcademicDataAndTutor() {
  // 1. Obtener todos los estudiantes
  let { data: studentsData, error: studentsError } = await supabase
    .from(TABLE)
    .select('*') // Seleccionamos todos los campos de la tabla principal
    .order('full_name'); // Opcional: Ordenar por nombre del estudiante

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
      studentID,
      tutorID,
      tutors_table (
        name,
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
    academicMap[row.studentID] = {
      gradeOfEntry: row.grade_of_entry,
      schoolOfOrigin: row.school_of_origin,
      reasonOfAdmission: row.reason_of_admission,
      generalObservs: row.general_observs
    };
  });

  // 5. Mapear la información de tutores por studentID para agruparlos
  const tutorsMap = {};
  tutorsData.forEach(row => {
    if (!tutorsMap[row.studentID]) {
      tutorsMap[row.studentID] = [];
    }
    if (row.tutors_table) { // Verificar si tutors_table existe
      tutorsMap[row.studentID].push({
        tutorId: row.tutorID,
        name: row.tutors_table.name,
        relationship: row.tutors_table.relationship
      });
    }
  });

  // 6. Combinar los datos en la estructura final deseada
  const processedData = studentsData.map(student => {
    // Buscar información académica correspondiente
    const academicInfo = academicMap[student.studentID] || null;

    // Buscar tutores correspondientes
    const tutorsList = tutorsMap[student.studentID] || [];

    // Devolver el objeto con la estructura final
    return {
      studentID: student.studentID,
      fullName: student.full_name,
      birthDate: student.birth_date,
      homeAddress: student.home_address,
      illnesses: student.illnesses,
      phoneNumber: student.phone_number,
      photo: student.photo,
      status: student.status,
      age: student.age,
      academicData: academicInfo,
      tutors: tutorsList // Lista de tutores para este estudiante
    };
  });

  return processedData;
}

// ... (otros métodos existentes) ...