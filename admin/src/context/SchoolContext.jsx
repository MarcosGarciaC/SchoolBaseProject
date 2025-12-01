import React, { useSyncExternalStore } from 'react'
import axios from 'axios'
import { useState, useEffect, createContext, useCallback } from 'react'

export const SchoolContext = createContext(null);

const SchoolContextProvider = (prop) => {
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const [genders, setGenders] = useState({ male: 0, female: 0, total: 0 }); // objeto completo

  const fetchGenders = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/students/gender-count`);
      setGenders(response.data);
    } catch (error) {
      console.error('Error fetching genders:', error);
      setGenders({ male: 0, female: 0, total: 0 });
    }
  }, [url]);

  const [teachersGenders, setTeachersGenders] = useState({ maleCount: 0, femaleCount: 0, totalTeachers: 0 });
  const fetchTeachersGenders = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/teachers/gender-count`);
      setTeachersGenders(response.data.data);
    } catch (error) {
      console.error('Error fetching genders:', error);
      setTeachersGenders({ maleCount: 0, femaleCount: 0, totalTeachers: 0 });
    }
  }, [url]);

  const [studentsGradesReport, setStudentsGradesReport] = useState(null);
  const fetchStudentsGradesReport = useCallback(async (schooleLevelId) => {
    try {
      const response = await axios.get(`${url}/api/grades/report-cards/${schooleLevelId}`);
      setStudentsGradesReport(response.data);
    } catch (error) {
      console.error('Error fetching students grades report:', error);
      setStudentsGradesReport(null);
    }
  }, [url]);

  const [schooLevels, setSchoolLevels] = useState([]);
  const fetchSchoolLevels = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/school-grades`);
      setSchoolLevels(response.data);
    } catch (error) {
      console.error('Error fetching school levels:', error);
      setSchoolLevels([]);
    }
  }, [url]);

  const [students, setStudents] = useState([]);
  const fetchStudents = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/students/report/student-info`)
      setStudents(response.data.data);
    } catch (error) {
      console.error('Error fetching students info:', error);
      setStudents([]);
    }
  }, [url]);



  const addNewStudentComplete = useCallback(async ({ student, file, tutors = [], academicData, tuitionData, user = null }) => {
    try {
      const formData = new FormData();

      // Adjuntar la foto si existe
      if (file) {
        formData.append('photo', file);
      }

      // Adjuntar los datos como strings JSON
      formData.append('student', JSON.stringify(student));
      formData.append('tutors', JSON.stringify(tutors));
      formData.append('academicData', JSON.stringify(academicData));
      formData.append('tuitionData', JSON.stringify(tuitionData));
      if (user) {
        formData.append('user', JSON.stringify(user));
      }

      const response = await axios.post(`${url}/api/students/complete`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Actualizar listas relevantes después de agregar (e.g., students y genders)
      await fetchStudents();
      await fetchGenders();

      return response.data;
    } catch (error) {
      console.error('Error adding new student complete:', error);
      throw error;
    }
  }, [url, fetchStudents, fetchGenders]);


  const [studentsInfo, setStudentsInfo] = useState([]);
  const fetchStudentsInfo = useCallback(async (studentID) => {
    try {
      const response = await axios.get(`${url}/api/students/${studentID}`);
      setStudentsInfo(response.data);
    } catch (error) {
      console.error('Error fetching students info:', error);
      setStudentsInfo([]);
    }
  }, [url]);


  const [teachers, setTeachers] = useState([]);
  const fetchTeachers = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/teachers`)
      setTeachers(response.data);
    } catch (error) {
      console.error('Error fetching teachers info:', error);
      setTeachers([]);
    }
  }, [url]);

  const [teachersInfo, setTeachersInfo] = useState([]);
  const fetchTeachersInfo = useCallback(async (teacherID) => {
    try {
      const response = await axios.get(`${url}/api/teachers/with-relations/${teacherID}`);
      setTeachersInfo(response.data);
    }
    catch (error) {
      console.error('Error fetching teachers info:', error);
      setTeachersInfo([]);
    }
  }, [url]);

  const addNewTeacherWithAssignments = useCallback(async ({
    teacher,
    file,
    homeroomLevelId = null,
    levelClassIds = [],
    user = null
  }) => {
    try {
      // El backend espera JSON en req.body (no multipart) para esta ruta.
      // Enviar payload como JSON: { teacherData, schoolLevelId, levelClassIds, userData }
      const payload = {
        teacherData: teacher,
        schoolLevelId: homeroomLevelId || null,
        levelClassIds: levelClassIds || [],
        userData: user || null
      };

      const response = await axios.post(
        `${url}/api/teacher-classes/teachers-with-classes`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      await fetchTeachers();
      await fetchTeachersGenders();

      return response.data;
    } catch (error) {
      console.error('Error adding new teacher with assignments:', error);
      throw error;
    }
  }, [url, fetchTeachers, fetchTeachersGenders]);

  const [debtors, setDebtors] = useState([]);
  const fetchDebtors = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/debtors/details/all`);
      setDebtors(response.data);
    }
    catch (error) {
      console.error('Error fetching debtors:', error);
      setDebtors([]);
    }
  }, [url]);

  const toggleStudentStatus = useCallback(async (studentid) => {
    try {
      const response = await axios.put(`${url}/api/students/students/${studentid}/status`);
      return response.data;
    } catch (error) {
      console.error("Error al cambiar estado del estudiante:", error);
      return { success: false };
    }
  }, [url]);

  const toggleteacherStatus = useCallback(async (teacherid) => {
    try {
      const response = await axios.patch(`${url}/api/teachers/status/${teacherid}`);
      return response.data;
    } catch (error) {
      console.error("Error al cambiar estado del estudiante:", error);
      return { success: false };
    }
  }, [url]);

  const [tutors, setTutors] = useState([]);
  const fetchTutors = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/tutors`);
      setTutors(response.data);
    }
    catch (error) {
      console.error('Error fetching tutors:', error);
      setTutors([]);
    }
  }, [url]);

  const [activeStudents, setActiveStudents] = useState([]);

  const fetchActiveStudents = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/student-tuitions`);

      const data = response.data?.data ?? response.data ?? [];

      // 🔥 Filtrar solo estudiantes con status TRUE
      const activeOnly = data.filter(student => student.status === true);

      setActiveStudents(activeOnly);
    } catch (error) {
      console.error('Error fetching active students:', error);
      setActiveStudents([]);
    }
  }, [url]);

    const [activeDebtorStudents, setActiveDebtorStudents] = useState([]);

  const fetchActiveDebtorStudents = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/student-tuitions/notdebtor`);

      const data = response.data?.data ?? response.data ?? [];

      // 🔥 Filtrar solo estudiantes con status TRUE
      const activeOnly = data.filter(student => student.status === true);

      setActiveDebtorStudents(activeOnly);
    } catch (error) {
      console.error('Error fetching active students:', error);
      setActiveDebtorStudents([]);
    }
  }, [url]);

  


  // Agregar este método para crear deudores
  const addDebtor = useCallback(async (debtorData) => {
    try {
      const response = await axios.post(`${url}/api/debtors`, debtorData);

      // Actualizar la lista de deudores después de agregar uno nuevo
      await fetchDebtors();

      return response.data;
    } catch (error) {
      console.error('Error adding debtor:', error);
      throw error;
    }
  }, [url, fetchDebtors]);

  const [payments, setPayments] = useState([]);
  const fetchPayments = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/student-tuitions/payments/report`)
      setPayments(response.data);
    } catch (error) {
      console.error('Error fetching payments:', error);
      throw error;
    }
  }, [url]);

  const [tuitions, setTuitions] = useState([]);
  const fetchTuitions = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/tuitions`);
      // backend may return { data: [...] } or directly array
      const data = response.data?.data ?? response.data ?? [];
      setTuitions(data);
    } catch (error) {
      console.error('Error fetching tuitions:', error);
      setTuitions([]);
    }
  }, [url]);

  const [discounts, setDiscounts] = useState([]);
  const fetchDiscounts = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/discounts`);
      const data = response.data?.data ?? response.data ?? [];
      setDiscounts(data);
    } catch (error) {
      console.error('Error fetching discounts:', error);
      setDiscounts([]);
    }
  }, [url])

  // Update addStudentTuition to post the full required payload
  const addStudentTuition = useCallback(async ({ studentid, tuitionid, discountid = null, school_levelid, tuition_date, scholarship = false }) => {
    try {
      const payload = {
        studentid,
        tuitionid,
        discountid,
        school_levelid,
        tuition_date,
        scholarship
      };

      const response = await axios.post(`${url}/api/student-tuitions`, payload, {
        headers: { 'Content-Type': 'application/json' }
      });

      // Refresh relevant lists
      await fetchActiveStudents();
      await fetchDebtors();
      await fetchPayments();

      return response.data;
    } catch (error) {
      console.error('Error creating student tuition:', error);
      throw error;
    }
  }, [url, fetchActiveStudents, fetchDebtors, fetchPayments]);

   const [users, setUsers] = useState([]);
  const fetchUsers = useCallback(async () => {
      try {
        const response = await axios.get(`${url}/api/users/with-student`);
        setUsers(response.data.data);
      }
      catch (error) {
        console.error('Error fetching users:', error);
        setUsers([]);
      
      }
    }, [url]);
   // obtener info tuition by level
    const [tuitionByLevel, setTuitionByLevel] = useState(null);
    const fetchTuitionByLevel = useCallback(async (level) => {
  try {
    const response = await axios.get(`${url}/api/settings/gt/${level}`);
    setTuitionByLevel(response.data.data || null);
    return response.data.data;
  } catch (error) {
    console.error("Error obteniendo tuition por level:", error);
    setTuitionByLevel(null);
    return null;
  }
}, [url]);
//actulizar esos mismo campos
  const updateTuitionByLevel = useCallback(async (level, updatedData) => {
  try {
    const response = await axios.put(`${url}/api/settings/udt/${level}`, updatedData);
    return response.data;
  } catch (error) {
    console.error("Error actualizando tuition por level:", error);
    throw error;
  }
}, [url]);
//obtener todos los descuentos por type
  const [discountByType, setDiscountByType] = useState(null);
const fetchDiscountByType = useCallback(async (type) => {
  try {
    const response = await axios.get(`${url}/api/settings/discount/gt/${type}`);
    setDiscountByType(response.data.data || null);
    return response.data.data;
  } catch (error) {
    console.error("Error obteniendo discount por type:", error);
    setDiscountByType(null);
    return null;
  }
}, [url]);
//actualizar by type
  const updateDiscountByType = useCallback(async (type, percent) => {
    try {
      const response = await axios.put(`${url}/api/settings/discount/udt/${type}`, { percent });
      return response.data;
    } catch (error) {
      console.error("Error actualizando discount por type:", error);
      throw error;
    }
  }, [url]);

  const [upStudent, setUpStudent] = useState([]);
  const fetchUpStudent = useCallback(async (studentID) => {
    try {
      const response = await axios.get(`${url}/api/students/${studentID}/full-data`)
      setUpStudent(response.data.data);
    } catch (error) {
      
    }
  }, [url])

  // --- Update helpers ---
  const updateStudentBasic = useCallback(async (studentid, studentPayload = {}, file = null) => {
    try {
      const formData = new FormData();

      // Append scalar fields
      Object.keys(studentPayload || {}).forEach(key => {
        const val = studentPayload[key];
        if (val !== undefined && val !== null) formData.append(key, String(val));
      });

      // Append photo if provided
      if (file) {
        formData.append('photo', file);
      }

      const response = await axios.put(`${url}/api/students/edit/${studentid}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // refresh students list
      await fetchStudents();

      return response.data;
    } catch (error) {
      console.error('Error updating student basic:', error);
      throw error;
    }
  }, [url, fetchStudents]);

  const updateTutorById = useCallback(async (tutorid, updates = {}) => {
    try {
      const response = await axios.put(`${url}/api/tutors/${tutorid}`, updates, {
        headers: { 'Content-Type': 'application/json' }
      });

      // optionally refresh tutors list
      await fetchTutors();

      return response.data;
    } catch (error) {
      console.error('Error updating tutor:', error);
      throw error;
    }
  }, [url, fetchTutors]);

  const updateUserById = useCallback(async (userid, updates = {}) => {
    try {
      const response = await axios.put(`${url}/api/users/${userid}`, updates, {
        headers: { 'Content-Type': 'application/json' }
      });

      // optionally refresh users
      await fetchUsers();

      return response.data;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }, [url, fetchUsers]);

  // Update teacher (multipart to allow photo upload)
  const updateTeacherById = useCallback(async (teacherid, teacherPayload = {}, file = null) => {
    try {
      const formData = new FormData();

      // Append numeric/string fields
      Object.keys(teacherPayload || {}).forEach(key => {
        const val = teacherPayload[key];
        if (val !== undefined && val !== null) formData.append(key, String(val));
      });

      // Append photo if provided
      if (file) {
        formData.append('photo', file);
      }

      const response = await axios.put(`${url}/api/teachers/${teacherid}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // refresh teachers list
      await fetchTeachers();

      return response.data;
    } catch (error) {
      console.error('Error updating teacher:', error);
      throw error;
    }
  }, [url, fetchTeachers]);
  
const [levels, setLevels] = useState([]);
  const [grades, setGrades] = useState([]);
  const [monthlyPayment, setMonthlyPayment] = useState(null);

  // --- Obtener todos los levels ---
  const fetchLevels = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/settings/`);
      console.log('fetchLevels response completa:', response);
console.log('response.data:', response.data);
console.log('response.data.data:', response.data?.data);
      setLevels(response.data.data || []);
      return response.data.data;
    } catch (error) {
      console.error("Error obteniendo levels:", error);

      setLevels([]);
      return [];
    }
  }, [url]);

  // --- Obtener grades por level ---
  const fetchGradesByLevel = useCallback(async (level) => {
    try {
      const response = await axios.get(`${url}/api/settings/${level}/grades`);
      setGrades(response.data.data || []);
      return response.data.data;
    } catch (error) {
      console.error("Error obteniendo grades por level:", error);
      setGrades([]);
      return [];
    }
  }, [url]);

  // --- Obtener monthly_payment por level y grade ---
  const fetchMonthlyPayment = useCallback(async (level, grade) => {
    try {
      const response = await axios.get(`${url}/api/settings/${level}/${grade}`);
      setMonthlyPayment(response.data.data?.monthly_payment || null);
      return response.data.data;
    } catch (error) {
      console.error("Error obteniendo monthly_payment:", error);
      setMonthlyPayment(null);
      return null;
    }
  }, [url]);

  // --- Actualizar monthly_payment ---
  const updateMonthlyPayment = useCallback(async (level, grade, newPayment) => {
    try {
      const response = await axios.put(
        `${url}/api/settings/${level}/${grade}`,
        { monthly_payment: newPayment }
      );
      setMonthlyPayment(response.data.data?.[0]?.monthly_payment || newPayment);
      return response.data;
    } catch (error) {
      console.error("Error actualizando monthly_payment:", error);
      throw error;
    }
  }, [url]);
//obtener maestros guias
const fetchTeacherGuide = useCallback(async (level, grade) => {
  try {
    const response = await axios.get(
      `${url}/api/settings/${level}/${grade}/teacher`
    );
    return response.data.data; 
  } catch (error) {
    console.error("Error obteniendo maestro guía:", error);
    return null;
  }
}, [url]);
//reasignar maestros guias 
const updateTeacherGuide = useCallback(async (level, grade, newTeacherId) => {
  try {
    const response = await axios.put(
      `${url}/api/settings/${level}/${grade}/teacher`,
      {
        teacherid: newTeacherId
      }
    );

    return response.data; 
  } catch (error) {
    console.error("Error actualizando maestro guía:", error);
    return { error: true, message: "No se pudo actualizar el maestro guía." };
  }
}, [url]);
const [activeTeachers, setActiveTeachers] = useState([]);

const fetchActiveTeachers = useCallback(async () => {
  try {
    const response = await axios.get(`${url}/api/settings/active`);
    const data = response.data?.data || response.data || [];
    setActiveTeachers(data);
    console.log("Maestros activos cargados:", data);
    return data;
  } catch (error) {
    console.error("Error obteniendo maestros activos:", error);
    setActiveTeachers([]);
    return [];
  }
}, [url]);

  const [teacherCompleteInfo, setTeacherCompleteInfo] = useState([]);
  const fetchTeacherCompleteInfo = useCallback( async (teacherID) => {
    try {
      const response = await axios.get(`${url}/api/teachers/complete-info/${teacherID}`)
      setTeacherCompleteInfo(response.data.data);
    } catch (error) {
      
    }
  }, [url])
  //Obtener los maestros y sus clases
  const [teacherClasses, setTeacherClasses] = useState([]);
const fetchTeacherClasses = useCallback(async () => {
  try {
    const response = await axios.get(`${url}/api/settings/clases`);

    if (response.data.success) {
      setTeacherClasses(response.data.data);
    } else {
      setTeacherClasses([]);
    }
  } catch (error) {
    console.error("Error obteniendo teacher classes:", error);
    setTeacherClasses([]);
  }
}, [url]);
//agregar asignaciones 
  const assignTeacherClass = useCallback(async (teacherid, level_classesid) => {
  try {
    const response = await axios.put(
      `${url}/api/settings/assign`,
      { teacherid, level_classesid }
    );

    return response.data; // success, error, message, etc.
  } catch (error) {
    console.error("Error asignando clase:", error);
    return { success: false, message: "Error asignando clase." };
  }
}, [url]);
//intercambio
const exchangeTeacherClasses = useCallback(
  async (teacherA, classX, teacherB, classY) => {
    try {
      const response = await axios.put(
        `${url}/api/settings/exchange`,
        { teacherA, classX, teacherB, classY }
      );

      return response.data;
    } catch (error) {
      console.error("Error intercambiando clases:", error);
      return { success: false, message: "Error intercambiando clases." };
    }
  },
  [url]
);

  //free clases
  const [freeClasses, setFreeClasses] = useState([]);

const fetchFreeClasses = async () => {
  try {
    const res = await axios.get(`${url}/api/settings/free`);
    if (res.data.success) setFreeClasses(res.data.data);
  } catch (err) {
    console.error("Error fetching free classes:", err);
  }
};


  // Función para crear un nuevo usuario
  const createUser = useCallback(async (userData) => {
    try {
      console.log('📤 Creando usuario:', userData);
      
      const response = await axios.post(`${url}/api/users`, userData, {
        headers: { 'Content-Type': 'application/json' }
      });

      console.log('✅ Usuario creado exitosamente:', response.data);
      
      // Actualizar la lista de usuarios después de crear uno nuevo
      await fetchUsers();

      return response.data;
    } catch (error) {
      console.error('❌ Error creando usuario:', error);
      console.error('Detalles del error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      throw error;
    }
  }, [url, fetchUsers]);

  const [monthlyPayments, setMonthlyPayments] = useState([]);
  const fetchMonthlyPayments = useCallback(async () =>{
    try {
      const response = await axios.get(`${url}/api/payments/report`);
      setMonthlyPayments(response.data);
    } catch (error) {
      
    }
  }, [url])

  // Agregar nuevo pago
const addPayment = useCallback(async (paymentData) => {
  try {
    const response = await axios.post(`${url}/api/payments`, paymentData, {
      headers: { 'Content-Type': 'application/json' }
    });

    // Actualizar listas relevantes después de agregar el pago
    await fetchPayments(); // Actualizar lista de pagos
    await fetchDebtors(); // Actualizar lista de deudores
    await fetchActiveStudents(); // Actualizar estudiantes activos si es necesario
    await fetchMonthlyPayments(); // Actualizar reporte de pagos mensuales si existe

    return response.data;
  } catch (error) {
    console.error('Error adding payment:', error);
    throw error;
  }
}, [url, fetchPayments, fetchDebtors, fetchActiveStudents, fetchMonthlyPayments]);

  const contextValue = {
    genders,
    fetchGenders,
    teachersGenders,
    fetchTeachersGenders,
    studentsGradesReport,
    fetchStudentsGradesReport,
    schooLevels,
    fetchSchoolLevels,
    students,
    fetchStudents,
    addNewStudentComplete,
    studentsInfo,
    fetchStudentsInfo,
    teachers,
    fetchTeachers,
    teachersInfo,
    fetchTeachersInfo,
    addNewTeacherWithAssignments,
    debtors,
    fetchDebtors,
    addDebtor,
    toggleStudentStatus,
    toggleteacherStatus,
    tutors,
    fetchTutors,
    activeStudents,
    fetchActiveStudents,
    activeDebtorStudents,
    fetchActiveDebtorStudents,
    payments,
    fetchPayments,
    fetchUsers,
    users,
    addStudentTuition,
    tuitions,
    fetchTuitions,
    discounts,
    fetchDiscounts,
    tuitionByLevel,
    fetchTuitionByLevel,
    updateTuitionByLevel, 
    discountByType,
    fetchDiscountByType,
    updateDiscountByType,
    upStudent,
    fetchUpStudent,
    updateStudentBasic,
    updateTutorById,
    updateUserById,
    updateTeacherById,
    levels,
    grades,
    monthlyPayment,
    fetchLevels,
    fetchGradesByLevel,
    fetchMonthlyPayment,
    updateMonthlyPayment,
    fetchTeacherGuide,
    updateTeacherGuide,
    activeTeachers,
    fetchActiveTeachers,
    teacherCompleteInfo,
    fetchTeacherCompleteInfo,
    teacherClasses,
    fetchTeacherClasses,
    assignTeacherClass,
    exchangeTeacherClasses,
    freeClasses,
    fetchFreeClasses,
    createUser,
    monthlyPayments,
    fetchMonthlyPayments,
    addPayment
  };

  return (
    <SchoolContext.Provider value={contextValue}>
      {prop.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;