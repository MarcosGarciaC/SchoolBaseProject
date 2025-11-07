import React from 'react'
import axios from 'axios'
import { useState } from 'react';

export const SchoolContext = React.createContext(null);

const SchoolContextProvider = (props) => {

  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const [studentClasses, setStudentClasses] = useState(null);
  const fetchStudentClasses = async (studentId) => {
    try {
      const response = await axios.get(`${url}/api/students/tuition-grades/${studentId}`);
      setStudentClasses(response.data.data);
    } catch (error) {
      console.error('Error fetching student classes:', error);
    }
  };

  // Single student state + fetcher
  const [student, setStudent] = useState(null);
  const getStudentById = async (studentId) => {
    if (!studentId) return console.warn('getStudentById: studentId is required')
    try {
      const endpoint = `${url}/api/students/${encodeURIComponent(String(studentId).trim())}`
      const response = await axios.get(endpoint)
      // controller returns the student object
      setStudent(response.data)
      return response.data
    } catch (error) {
      console.error('Error fetching student by id:', error)
      return null
    }
  }

  const [teachersInfo, setTeachersInfo] = useState(null);
  const fetchTeacherInfo = async (school_levelId) => {
    try {
      const response = await axios.get(`${url}/api/teacher-classes/teachers-with-classes/level/${school_levelId}`);
      setTeachersInfo(response.data);
    } catch (error) {
      console.error('Error fetching teachers by school_level:', error);
    }
  }

  const [guiderTeacher, setGuiderTeacher] = useState(null);
  const fetchGuiderTeacher = async (school_levelId) => {
    try {
      const response = await axios.get(`${url}/api/teachers/report/${school_levelId}`);
      setGuiderTeacher(response.data);
    } catch (error) {
      console.error('Error fetching teachers by school_level:', error);
    }
  }

  const [classAssignments, setClassAssignments] = useState(null);
  const fetchClassAssignments = async (studentId, className = null) => {
    if (!studentId) return console.warn('fetchClassAssignments: studentId is required')
    try {
      let endpoint = `${url}/api/grade-classes/student/${studentId}/latest`
      if (className && String(className).trim().length) {
        endpoint += `?className=${encodeURIComponent(String(className).trim())}`
      }
      const response = await axios.get(endpoint)
      setClassAssignments(response.data)
    } catch (error) {
      console.error('Error fetching class assignments:', error)
    }
  }

  // Assistances by class name / student+class (prefer server-side student+class)
  const [assistancesByClass, setAssistancesByClass] = useState(null)

  /**
   * Fetch assistances for a specific student and class using server-side filter.
   * This calls backend service getAssistancesWithDetailsByStudentAndClass via
   * route: GET /api/assistances/report-class-student/:studentid/:class_name
   */
  const fetchAssistancesByStudentAndClass = async (studentID, className) => {
    if (!studentID || !className) return console.warn('fetchAssistancesByStudentAndClass: studentID and className are required')
    try {
      const endpoint = `${url}/api/assistances/report-class-student/${encodeURIComponent(String(studentID).trim())}/${encodeURIComponent(String(className).trim())}`
      const response = await axios.get(endpoint)
      // controller returns array of processed assistances
      setAssistancesByClass(response.data)
    } catch (error) {
      console.error('Error fetching assistances by student and class:', error)
    }
  }

  // Backwards-compatible wrapper: if caller only provides className, fallback to
  // the older class-only endpoint. Prefer using fetchAssistancesByStudentAndClass.
  const fetchAssistancesByClassName = async (className, studentID = null) => {
    if (studentID) return fetchAssistancesByStudentAndClass(studentID, className)
    if (!className) return console.warn('fetchAssistancesByClassName: className is required')
    try {
      const endpoint = `${url}/api/assistances/class/${encodeURIComponent(String(className).trim())}`
      const response = await axios.get(endpoint)
      setAssistancesByClass(response.data)
    } catch (error) {
      console.error('Error fetching assistances by class name:', error)
    }
  }

  // Assistances by student (to support latest tuition + class filtering)
  const [assistancesByStudent, setAssistancesByStudent] = useState(null)
  const fetchAssistancesByStudent = async (studentID) => {
    if (!studentID) return console.warn('fetchAssistancesByStudent: studentID is required')
    try {
      const endpoint = `${url}/api/assistances/student/${encodeURIComponent(String(studentID).trim())}`
      const response = await axios.get(endpoint)
      setAssistancesByStudent(response.data)
    } catch (error) {
      console.error('Error fetching assistances by student:', error)
    }
  }

  const [studentTutors, setStudentTutors] = useState(null);
  const fetchStudentTutors = async (studentId) => {
    try {
      const response = await axios.get(`${url}/api/student-tutors/student/${studentId}/tutors`);
      setStudentTutors(response.data || []);
    } catch (error) {
      console.error('Error fetching tutor info by student:', error)
      setStudentTutors([]); 
    }
  }

  const [studentDiscounts, setStudentDiscounts] = useState(null);
  const fetchStudentDiscounts = async (studentId) => {
    try {
      const response = await axios.get(`${url}/api/student-tuitions/students-with-discounts/${studentId}`);
      setStudentDiscounts(response.data || []);
    } catch(error) {
      console.error('Error fetching discounts info by student:', error)
      setStudentDiscounts([]); 
    }
  }

  const [lastTuitionAndPayments, setLastTuitionAndPayments] = useState(null);

  const fetchLastTuitionAndPayments = async (studentId) => {
    if (!studentId) return console.warn('fetchLastTuitionAndPayments: studentId is required');
    try {
      const endpoint = `${url}/api/students/last/${encodeURIComponent(String(studentId).trim())}`;
      const response = await axios.get(endpoint);
      setLastTuitionAndPayments(response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching last tuition and payments:', error);
      setLastTuitionAndPayments(null);
      return null;
    }
  };

    // Debtors with details by student
  const [studentDebtors, setStudentDebtors] = useState(null);

  const fetchStudentDebtors = async (studentId) => {
    if (!studentId) return console.warn('fetchStudentDebtors: studentId is required');
    try {
      const endpoint = `${url}/api/debtors/details/student/${encodeURIComponent(String(studentId).trim())}`;
      const response = await axios.get(endpoint);
      setStudentDebtors(response.data || []);
      return response.data;
    } catch (error) {
      console.error('Error fetching debtor details by student:', error);
      setStudentDebtors([]);
      return [];
    }
  };

  const contextValue = {
    studentClasses,
    fetchStudentClasses,
    teachersInfo,
    fetchTeacherInfo,
    guiderTeacher,
    fetchGuiderTeacher,
    classAssignments,
    fetchClassAssignments,
    assistancesByClass,
    fetchAssistancesByClassName,
    assistancesByStudent,
    fetchAssistancesByStudent,
    student,
    getStudentById,
    studentTutors,
    fetchStudentTutors,
    studentDiscounts,
    fetchStudentDiscounts,
    lastTuitionAndPayments,
    fetchLastTuitionAndPayments,
    studentDebtors,
    fetchStudentDebtors
  };

  return (
    <SchoolContext.Provider value={contextValue}>
      {props.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;
