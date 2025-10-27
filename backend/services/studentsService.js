import supabase from '../config/db.js'

const TABLE = 'students_table'
const PK = 'studentID'

export async function getAllStudents() {
  const { data, error } = await supabase
    .from('students_table')
    .select(`
      studentID,
      first_name,
      middle_name,
      first_lastname,
      second_lastname,
      gender,
      birth_date,
      home_address,
      illnesses,
      photo,
      phone_number,
      status,
      Code_MINED
    `)
    .order('studentID', { ascending: true }); 

  if (error) throw error;

  //Mapeo de datos para ordenarlos
  const students = data.map(student => ({
    studentID: student.studentID,
    first_name: student.first_name?.trim() || '',
    middle_name: student.middle_name?.trim() || '',
    first_lastname: student.first_lastname?.trim() || '',
    second_lastname: student.second_lastname?.trim() || '',
    gender: student.gender,
    birth_date: student.birth_date,
    home_address: student.home_address?.trim() || '',
    photo:student.photo,
    phone_number: student.phone_number,
    status:student.status,
    Code_MINED:student.Code_MINED

  }));

  return students;
}
//obtiene student by ID
export async function getStudentById(id) {
  const { data, error } = await supabase
    .from('students_table')
    .select(`
      studentID,
      first_name,
      middle_name,
      first_lastname,
      second_lastname,
      gender,
      birth_date,
      home_address,
      illnesses,
      photo,
      phone_number,
      status,
      Code_MINED
    `)
    .eq('studentID', id)
    .single();

  if (error) throw error;
//mapeo de datos para ordenarlos
  const student = {
    studentID: data.studentID,
    first_name: data.first_name?.trim() || '',
    middle_name: data.middle_name?.trim() || '',
    first_lastname: data.first_lastname?.trim() || '',
    second_lastname: data.second_lastname?.trim() || '',
    gender: data.gender,
    birth_date: data.birth_date,
    home_address: data.home_address?.trim() || '',
    illnesses: data.illnesses,
    photo: data.photo,
    phone_number: data.phone_number,
    status: data.status,
    Code_MINED: data.Code_MINED
  };

  return student;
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
    .order('first_lastname'); // Opcional: Ordenar por apellido del estudiante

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
        first_name,
        middle_name,
        first_lastname,
        second_lastname,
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
      first_name: student.first_name,
      middle_name: student.middle_name,
      first_lastname: student.first_lastname,
      second_lastname: student.second_lastname,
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

export async function getStudentTuitionAndGradesById(studentId) {
  const { data, error } = await supabase
    .from('student_tuitions')
    .select(`
      studentID,
      students_table (
        first_name
      ),
      tuitions (
        tuition_date
      ),
      school_grades (
        school_grades_classes (
          grade_classes (
            class_name,
            class_description
          )
        )
      ),
      grades (
        grade_classes (
          class_name,
          class_description
        )
      )
    `)
    .eq('studentID', studentId);

  if (error) {
    console.error('Error fetching student tuition and grades:', error.message);
    throw new Error(`Failed to fetch data: ${error.message}`);
  }

  // Encontrar la matrícula más reciente
  const latestTuition = data.reduce((latest, current) => {
    const currentDate = new Date(current.tuitions?.tuition_date || '1970-01-01');
    const latestDate = new Date(latest.tuitions?.tuition_date || '1970-01-01');
    return currentDate > latestDate ? current : latest;
  }, data[0]);

  const allClasses = [
    ...(latestTuition.school_grades?.school_grades_classes?.map(sgc => ({
      class_name: sgc.grade_classes?.class_name || '',
      class_description: sgc.grade_classes?.class_description || ''
    })) || []),
    ...(latestTuition.grades?.map(g => ({
      class_name: g.grade_classes?.class_name || '',
      class_description: g.grade_classes?.class_description || ''
    })) || [])
  ];

  // Eliminar duplicados basados en class_name
  const uniqueClasses = Array.from(
    new Map(allClasses.map(cls => [cls.class_name, cls])).values()
  );

  const formattedData = {
    studentID: latestTuition.studentID,
    first_name: latestTuition.students_table?.first_name || '',
    tuition_date: latestTuition.tuitions?.tuition_date || null,
    classes: uniqueClasses
  };

  return [formattedData];
}