import React from 'react'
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

  const addNewTeacherWithAssignments = useCallback(async ({ teacher, file, schoolLevelId = null, levelClassIds = [] }) => {
    try {
      const formData = new FormData();

      // Adjuntar la foto si existe
      if (file) {
        formData.append('photo', file);
      }

      // Adjuntar los datos como strings JSON o valores directos
      formData.append('teacherData', JSON.stringify(teacher));
      if (schoolLevelId) {
        formData.append('schoolLevelId', schoolLevelId);
      }
      formData.append('levelClassIds', JSON.stringify(levelClassIds));

      const response = await axios.post(`${url}/api/teacher-classes/teachers-with-classes`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Actualizar listas relevantes después de agregar (e.g., teachers y teachersGenders)
      await fetchTeachers();
      await fetchTeachersGenders();

      return response.data;
    } catch (error) {
      console.error('Error adding new teacher with assignments:', error);
      throw error;
    }
  }, [url, fetchTeachers, fetchTeachersGenders]);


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
  };

  return (
    <SchoolContext.Provider value={contextValue}>
      {prop.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;