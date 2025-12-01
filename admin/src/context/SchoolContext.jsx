import React, { useState, useEffect, createContext, useCallback } from 'react';
import axios from 'axios';

export const SchoolContext = createContext(null);

// Componente de modal para mostrar advertencias
const WarningModal = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '10px',
        maxWidth: '500px',
        width: '90%',
        boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
      }}>
        <h3 style={{ color: '#f39c12', marginTop: 0 }}>⚠️ Advertencia</h3>
        <p style={{ fontSize: '16px', lineHeight: '1.5' }}>{message}</p>
        <div style={{ textAlign: 'right', marginTop: '20px' }}>
          <button
            onClick={onClose}
            style={{
              backgroundColor: '#f39c12',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};

const SchoolContextProvider = (prop) => {
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  // Estado para manejar las advertencias
  const [warning, setWarning] = useState(null);

  // Función para mostrar advertencias
  const showWarning = useCallback((errorMessage) => {
    console.warn('⚠️ Advertencia:', errorMessage);
    setWarning(errorMessage);

    // Auto-cerrar después de 8 segundos
    setTimeout(() => {
      setWarning(null);
    }, 8000);
  }, []);

  // Función para manejar errores de manera consistente
  const handleError = useCallback((error, contextMessage, defaultReturnValue) => {
    const errorMessage = error.response?.data?.message ||
      error.message ||
      `Error en ${contextMessage}`;

    // Mostrar como advertencia en consola
    console.warn(`⚠️ Advertencia en ${contextMessage}:`, {
      mensaje: errorMessage,
      error: error,
      timestamp: new Date().toISOString()
    });

    // Mostrar ventana emergente al usuario
    showWarning(`Estás haciendo algo mal en ${contextMessage}. Revisa lo que has hecho.`);

    return defaultReturnValue;
  }, [showWarning]);

  const [genders, setGenders] = useState({ male: 0, female: 0, total: 0 });

  const fetchGenders = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/students/gender-count`);
      setGenders(response.data);
    } catch (error) {
      handleError(error, 'fetchGenders', { male: 0, female: 0, total: 0 });
      setGenders({ male: 0, female: 0, total: 0 });
    }
  }, [url, handleError]);

  const [teachersGenders, setTeachersGenders] = useState({ maleCount: 0, femaleCount: 0, totalTeachers: 0 });
  const fetchTeachersGenders = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/teachers/gender-count`);
      setTeachersGenders(response.data.data);
    } catch (error) {
      handleError(error, 'fetchTeachersGenders', { maleCount: 0, femaleCount: 0, totalTeachers: 0 });
      setTeachersGenders({ maleCount: 0, femaleCount: 0, totalTeachers: 0 });
    }
  }, [url, handleError]);

  const [studentsGradesReport, setStudentsGradesReport] = useState(null);
  const fetchStudentsGradesReport = useCallback(async (schooleLevelId) => {
    try {
      const response = await axios.get(`${url}/api/grades/report-cards/${schooleLevelId}`);
      setStudentsGradesReport(response.data);
    } catch (error) {
      handleError(error, 'fetchStudentsGradesReport', null);
      setStudentsGradesReport(null);
    }
  }, [url, handleError]);

  const [schooLevels, setSchoolLevels] = useState([]);
  const fetchSchoolLevels = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/school-grades`);
      setSchoolLevels(response.data);
    } catch (error) {
      handleError(error, 'fetchSchoolLevels', []);
      setSchoolLevels([]);
    }
  }, [url, handleError]);

  const [students, setStudents] = useState([]);
  const fetchStudents = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/students/report/student-info`)
      setStudents(response.data.data);
    } catch (error) {
      handleError(error, 'fetchStudents', []);
      setStudents([]);
    }
  }, [url, handleError]);

  const addNewStudentComplete = useCallback(async ({ student, file, tutors = [], academicData, tuitionData, user = null }) => {
    try {
      const formData = new FormData();

      if (file) {
        formData.append('photo', file);
      }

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

      await fetchStudents();
      await fetchGenders();

      return response.data;
    } catch (error) {
      handleError(error, 'addNewStudentComplete', null);
      throw error;
    }
  }, [url, fetchStudents, fetchGenders, handleError]);

  const [studentsInfo, setStudentsInfo] = useState([]);
  const fetchStudentsInfo = useCallback(async (studentID) => {
    try {
      const response = await axios.get(`${url}/api/students/${studentID}`);
      setStudentsInfo(response.data);
    } catch (error) {
      handleError(error, 'fetchStudentsInfo', []);
      setStudentsInfo([]);
    }
  }, [url, handleError]);

  const [teachers, setTeachers] = useState([]);
  const fetchTeachers = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/teachers`)
      setTeachers(response.data);
    } catch (error) {
      handleError(error, 'fetchTeachers', []);
      setTeachers([]);
    }
  }, [url, handleError]);

  const [teachersInfo, setTeachersInfo] = useState([]);
  const fetchTeachersInfo = useCallback(async (teacherID) => {
    try {
      const response = await axios.get(`${url}/api/teachers/with-relations/${teacherID}`);
      setTeachersInfo(response.data);
    } catch (error) {
      handleError(error, 'fetchTeachersInfo', []);
      setTeachersInfo([]);
    }
  }, [url, handleError]);

  const addNewTeacherWithAssignments = useCallback(async ({
    teacher,
    file,
    homeroomLevelId = null,
    levelClassIds = [],
    user = null
  }) => {
    try {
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
      handleError(error, 'addNewTeacherWithAssignments', null);
      throw error;
    }
  }, [url, fetchTeachers, fetchTeachersGenders, handleError]);

  const [debtors, setDebtors] = useState([]);
  const fetchDebtors = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/debtors/details/all`);
      setDebtors(response.data);
    } catch (error) {
      handleError(error, 'fetchDebtors', []);
      setDebtors([]);
    }
  }, [url, handleError]);

  const toggleStudentStatus = useCallback(async (studentid) => {
    try {
      const response = await axios.put(`${url}/api/students/students/${studentid}/status`);
      return response.data;
    } catch (error) {
      handleError(error, 'toggleStudentStatus', { success: false });
      return { success: false };
    }
  }, [url, handleError]);

  const toggleteacherStatus = useCallback(async (teacherid) => {
    try {
      const response = await axios.patch(`${url}/api/teachers/status/${teacherid}`);
      return response.data;
    } catch (error) {
      handleError(error, 'toggleteacherStatus', { success: false });
      return { success: false };
    }
  }, [url, handleError]);

  const [tutors, setTutors] = useState([]);
  const fetchTutors = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/tutors`);
      setTutors(response.data);
    } catch (error) {
      handleError(error, 'fetchTutors', []);
      setTutors([]);
    }
  }, [url, handleError]);

  const [activeStudents, setActiveStudents] = useState([]);
  const fetchActiveStudents = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/student-tuitions`);
      const data = response.data?.data ?? response.data ?? [];
      const activeOnly = data.filter(student => student.status === true);
      setActiveStudents(activeOnly);
    } catch (error) {
      handleError(error, 'fetchActiveStudents', []);
      setActiveStudents([]);
    }
  }, [url, handleError]);

  const [activeDebtorStudents, setActiveDebtorStudents] = useState([]);
  const fetchActiveDebtorStudents = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/student-tuitions/notdebtor`);
      const data = response.data?.data ?? response.data ?? [];
      const activeOnly = data.filter(student => student.status === true);
      setActiveDebtorStudents(activeOnly);
    } catch (error) {
      handleError(error, 'fetchActiveDebtorStudents', []);
      setActiveDebtorStudents([]);
    }
  }, [url, handleError]);

  const addDebtor = useCallback(async (debtorData) => {
    try {
      const response = await axios.post(`${url}/api/debtors`, debtorData);
      await fetchDebtors();
      return response.data;
    } catch (error) {
      handleError(error, 'addDebtor', null);
      throw error;
    }
  }, [url, fetchDebtors, handleError]);

  const [payments, setPayments] = useState([]);
  const fetchPayments = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/student-tuitions/payments/report`)
      setPayments(response.data);
    } catch (error) {
      handleError(error, 'fetchPayments', []);
      throw error;
    }
  }, [url, handleError]);

  const [tuitions, setTuitions] = useState([]);
  const fetchTuitions = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/tuitions`);
      const data = response.data?.data ?? response.data ?? [];
      setTuitions(data);
    } catch (error) {
      handleError(error, 'fetchTuitions', []);
      setTuitions([]);
    }
  }, [url, handleError]);

  const [discounts, setDiscounts] = useState([]);
  const fetchDiscounts = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/discounts`);
      const data = response.data?.data ?? response.data ?? [];
      setDiscounts(data);
    } catch (error) {
      handleError(error, 'fetchDiscounts', []);
      setDiscounts([]);
    }
  }, [url, handleError]);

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

      await fetchActiveStudents();
      await fetchDebtors();
      await fetchPayments();

      return response.data;
    } catch (error) {
      handleError(error, 'addStudentTuition', null);
      throw error;
    }
  }, [url, fetchActiveStudents, fetchDebtors, fetchPayments, handleError]);

  const [users, setUsers] = useState([]);
  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/users/with-student`);
      setUsers(response.data.data);
    } catch (error) {
      handleError(error, 'fetchUsers', []);
      setUsers([]);
    }
  }, [url, handleError]);

  const [tuitionByLevel, setTuitionByLevel] = useState(null);
  const fetchTuitionByLevel = useCallback(async (level) => {
    try {
      const response = await axios.get(`${url}/api/settings/gt/${level}`);
      setTuitionByLevel(response.data.data || null);
      return response.data.data;
    } catch (error) {
      handleError(error, 'fetchTuitionByLevel', null);
      setTuitionByLevel(null);
      return null;
    }
  }, [url, handleError]);

  const updateTuitionByLevel = useCallback(async (level, updatedData) => {
    try {
      const response = await axios.put(`${url}/api/settings/udt/${level}`, updatedData);
      return response.data;
    } catch (error) {
      handleError(error, 'updateTuitionByLevel', null);
      throw error;
    }
  }, [url, handleError]);

  const [discountByType, setDiscountByType] = useState(null);
  const fetchDiscountByType = useCallback(async (type) => {
    try {
      const response = await axios.get(`${url}/api/settings/discount/gt/${type}`);
      setDiscountByType(response.data.data || null);
      return response.data.data;
    } catch (error) {
      handleError(error, 'fetchDiscountByType', null);
      setDiscountByType(null);
      return null;
    }
  }, [url, handleError]);

  const updateDiscountByType = useCallback(async (type, percent) => {
    try {
      const response = await axios.put(`${url}/api/settings/discount/udt/${type}`, { percent });
      return response.data;
    } catch (error) {
      handleError(error, 'updateDiscountByType', null);
      throw error;
    }
  }, [url, handleError]);

  const [upStudent, setUpStudent] = useState([]);
  const fetchUpStudent = useCallback(async (studentID) => {
    try {
      const response = await axios.get(`${url}/api/students/${studentID}/full-data`)
      setUpStudent(response.data.data);
    } catch (error) {
      handleError(error, 'fetchUpStudent', []);
      setUpStudent([]);
    }
  }, [url, handleError]);

  const updateStudentBasic = useCallback(async (studentid, studentPayload = {}, file = null) => {
    try {
      const formData = new FormData();
      Object.keys(studentPayload || {}).forEach(key => {
        const val = studentPayload[key];
        if (val !== undefined && val !== null) formData.append(key, String(val));
      });

      if (file) {
        formData.append('photo', file);
      }

      const response = await axios.put(`${url}/api/students/edit/${studentid}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      await fetchStudents();
      return response.data;
    } catch (error) {
      handleError(error, 'updateStudentBasic', null);
      throw error;
    }
  }, [url, fetchStudents, handleError]);

  const updateTutorById = useCallback(async (tutorid, updates = {}) => {
    try {
      const response = await axios.put(`${url}/api/tutors/${tutorid}`, updates, {
        headers: { 'Content-Type': 'application/json' }
      });

      await fetchTutors();
      return response.data;
    } catch (error) {
      handleError(error, 'updateTutorById', null);
      throw error;
    }
  }, [url, fetchTutors, handleError]);

  const updateUserById = useCallback(async (userid, updates = {}) => {
    try {
      const response = await axios.put(`${url}/api/users/${userid}`, updates, {
        headers: { 'Content-Type': 'application/json' }
      });

      await fetchUsers();
      return response.data;
    } catch (error) {
      handleError(error, 'updateUserById', null);
      throw error;
    }
  }, [url, fetchUsers, handleError]);

  const updateTeacherById = useCallback(async (teacherid, teacherPayload = {}, file = null) => {
    try {
      const formData = new FormData();
      Object.keys(teacherPayload || {}).forEach(key => {
        const val = teacherPayload[key];
        if (val !== undefined && val !== null) formData.append(key, String(val));
      });

      if (file) {
        formData.append('photo', file);
      }

      const response = await axios.put(`${url}/api/teachers/${teacherid}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      await fetchTeachers();
      return response.data;
    } catch (error) {
      handleError(error, 'updateTeacherById', null);
      throw error;
    }
  }, [url, fetchTeachers, handleError]);

  const [levels, setLevels] = useState([]);
  const [grades, setGrades] = useState([]);
  const [monthlyPayment, setMonthlyPayment] = useState(null);

  const fetchLevels = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/settings/`);
      setLevels(response.data.data || []);
      return response.data.data;
    } catch (error) {
      handleError(error, 'fetchLevels', []);
      setLevels([]);
      return [];
    }
  }, [url, handleError]);

  const fetchGradesByLevel = useCallback(async (level) => {
    try {
      const response = await axios.get(`${url}/api/settings/${level}/grades`);
      setGrades(response.data.data || []);
      return response.data.data;
    } catch (error) {
      handleError(error, 'fetchGradesByLevel', []);
      setGrades([]);
      return [];
    }
  }, [url, handleError]);

  const fetchMonthlyPayment = useCallback(async (level, grade) => {
    try {
      const response = await axios.get(`${url}/api/settings/${level}/${grade}`);
      setMonthlyPayment(response.data.data?.monthly_payment || null);
      return response.data.data;
    } catch (error) {
      handleError(error, 'fetchMonthlyPayment', null);
      setMonthlyPayment(null);
      return null;
    }
  }, [url, handleError]);

  const updateMonthlyPayment = useCallback(async (level, grade, newPayment) => {
    try {
      const response = await axios.put(
        `${url}/api/settings/${level}/${grade}`,
        { monthly_payment: newPayment }
      );
      setMonthlyPayment(response.data.data?.[0]?.monthly_payment || newPayment);
      return response.data;
    } catch (error) {
      handleError(error, 'updateMonthlyPayment', null);
      throw error;
    }
  }, [url, handleError]);

  const fetchTeacherGuide = useCallback(async (level, grade) => {
    try {
      const response = await axios.get(
        `${url}/api/settings/${level}/${grade}/teacher`
      );
      return response.data.data;
    } catch (error) {
      handleError(error, 'fetchTeacherGuide', null);
      return null;
    }
  }, [url, handleError]);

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
      handleError(error, 'updateTeacherGuide', { error: true, message: "No se pudo actualizar el maestro guía." });
      return { error: true, message: "No se pudo actualizar el maestro guía." };
    }
  }, [url, handleError]);

  const [activeTeachers, setActiveTeachers] = useState([]);
  const fetchActiveTeachers = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/settings/active`);
      const data = response.data?.data || response.data || [];
      setActiveTeachers(data);
      return data;
    } catch (error) {
      handleError(error, 'fetchActiveTeachers', []);
      setActiveTeachers([]);
      return [];
    }
  }, [url, handleError]);

  const [teacherCompleteInfo, setTeacherCompleteInfo] = useState([]);
  const fetchTeacherCompleteInfo = useCallback(async (teacherID) => {
    try {
      const response = await axios.get(`${url}/api/teachers/complete-info/${teacherID}`)
      setTeacherCompleteInfo(response.data.data);
    } catch (error) {
      handleError(error, 'fetchTeacherCompleteInfo', []);
      setTeacherCompleteInfo([]);
    }
  }, [url, handleError]);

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
      handleError(error, 'fetchTeacherClasses', []);
      setTeacherClasses([]);
    }
  }, [url, handleError]);

  const assignTeacherClass = useCallback(async (teacherid, level_classesid) => {
    try {
      const response = await axios.put(
        `${url}/api/settings/assign`,
        { teacherid, level_classesid }
      );
      return response.data;
    } catch (error) {
      handleError(error, 'assignTeacherClass', { success: false, message: "Error asignando clase." });
      return { success: false, message: "Error asignando clase." };
    }
  }, [url, handleError]);

  const exchangeTeacherClasses = useCallback(
    async (teacherA, classX, teacherB, classY) => {
      try {
        const response = await axios.put(
          `${url}/api/settings/exchange`,
          { teacherA, classX, teacherB, classY }
        );
        return response.data;
      } catch (error) {
        handleError(error, 'exchangeTeacherClasses', { success: false, message: "Error intercambiando clases." });
        return { success: false, message: "Error intercambiando clases." };
      }
    },
    [url, handleError]
  );

  const [freeClasses, setFreeClasses] = useState([]);
  const fetchFreeClasses = useCallback(async () => {
    try {
      const res = await axios.get(`${url}/api/settings/free`);
      if (res.data.success) setFreeClasses(res.data.data.data);
    } catch (error) {
      handleError(error, 'fetchFreeClasses', []);
    }
  }, [url, handleError]);

  const createUser = useCallback(async (userData) => {
    try {
      const response = await axios.post(`${url}/api/users`, userData, {
        headers: { 'Content-Type': 'application/json' }
      });
      await fetchUsers();
      return response.data;
    } catch (error) {
      handleError(error, 'createUser', null);
      throw error;
    }
  }, [url, fetchUsers, handleError]);

  const [monthlyPayments, setMonthlyPayments] = useState([]);
  const fetchMonthlyPayments = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/payments/report`);
      setMonthlyPayments(response.data);
    } catch (error) {
      handleError(error, 'fetchMonthlyPayments', []);
      setMonthlyPayments([]);
    }
  }, [url, handleError]);

  const addPayment = useCallback(async (paymentData) => {
    try {
      const response = await axios.post(`${url}/api/payments`, paymentData, {
        headers: { 'Content-Type': 'application/json' }
      });

      await fetchPayments();
      await fetchDebtors();
      await fetchActiveStudents();
      await fetchMonthlyPayments();

      return response.data;
    } catch (error) {
      handleError(error, 'addPayment', null);
      throw error;
    }
  }, [url, fetchPayments, fetchDebtors, fetchActiveStudents, fetchMonthlyPayments, handleError]);


  const deleteDebtor = useCallback(async (debtorId) => {
    try {
      // Confirmación de seguridad antes de eliminar
      if (!window.confirm('¿Estás seguro de que deseas eliminar este deudor? Esta acción no se puede deshacer.')) {
        return { success: false, message: 'Operación cancelada por el usuario' };
      }

      const response = await axios.delete(`${url}/api/debtors/${debtorId}`);

      // Actualizar la lista de deudores después de eliminar
      await fetchDebtors();

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message ||
        error.message ||
        'Error al eliminar deudor';

      // Mostrar mensaje de error al usuario
      alert(`Error al eliminar deudor: ${errorMessage}`);

      console.error('Error al eliminar deudor:', error);
      return {
        success: false,
        message: errorMessage
      };
    }
  }, [url, fetchDebtors]);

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
    addPayment,
    deleteDebtor,
    // Exponer función para cerrar advertencia manualmente
    closeWarning: () => setWarning(null)
  };

  return (
    <>
      <SchoolContext.Provider value={contextValue}>
        {prop.children}
      </SchoolContext.Provider>

      {/* Modal de advertencia */}
      <WarningModal
        message={warning}
        onClose={() => setWarning(null)}
      />
    </>
  );
};

export default SchoolContextProvider;