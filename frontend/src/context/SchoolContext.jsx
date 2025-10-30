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

  // Assistances by class name (frontend instance for getAssistancesWithDetailsByClassName)
  const [assistancesByClass, setAssistancesByClass] = useState(null)
  const fetchAssistancesByClassName = async (className) => {
    if (!className) return console.warn('fetchAssistancesByClassName: className is required')
    try {
      const endpoint = `${url}/api/assistances/class/${encodeURIComponent(String(className).trim())}`
      const response = await axios.get(endpoint)
      // controller returns array of processed assistances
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
    fetchAssistancesByStudent
  };

  return (
    <SchoolContext.Provider value={contextValue}>
      {props.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;
