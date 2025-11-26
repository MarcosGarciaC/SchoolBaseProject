import React from 'react'
import axios from 'axios'
import { useState, useEffect, createContext, useCallback } from 'react'
import { set } from 'mongoose';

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
  const fetchStudents = useCallback(async ()=> {
    try {
      const response = await axios.get(`${url}/api/students/report/student-info`)   
      setStudents(response.data.data); 
    } catch (error) {
      console.error('Error fetching students info:', error);
      setStudents([]);
    }
  }, [url]);

  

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
    fetchStudents
  };

  return (
    <SchoolContext.Provider value={contextValue}>
      {prop.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;