import React from 'react';
import axios from 'axios';
import { useState, useCallback } from "react";

export const SchoolContext = React.createContext(null);

const SchoolContextProvider = (props) => {
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const [assistances, setAssistances] = useState([]);
  const [students, setStudents] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [grades, setGrades] = useState([]);
  const [studentGrades, setStudentGrades] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const fetchAssistances = useCallback(async (classID) => {
    try {
      const response = await axios.get(`${url}/api/assistances/level-class/${classID}/current-year`);
      setAssistances(response.data);
    } catch (error) {
      console.error('Error fetching class assistances', error);
      setAssistances([]);
    }
  }, [url]);

  const updateAssistanceStatus = useCallback(async (levelClassId, studentId, newStatus) => {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data: todayAssistances } = await axios.get(
        `${url}/api/assistances/level-class/${levelClassId}/current-year?startDate=${today}&endDate=${today}`
      );

      const record = todayAssistances.find(r => r.studentid === studentId);

      if (record && record.assistanceid) {
        await axios.put(`${url}/api/assistances/${record.assistanceid}`, {
          status: newStatus,
          assistance_date: today
        });
      } else {
        const studentData = assistances.find(s => s.studentid === studentId);
        if (!studentData || !studentData.student_tuitionid) {
          throw new Error('Matrícula no encontrada');
        }

        await axios.post(`${url}/api/assistances`, {
          status: newStatus,
          assistance_date: today,
          student_tuitionid: studentData.student_tuitionid,
          level_classesid: levelClassId
        });
      }

      await fetchAssistances(levelClassId);
    } catch (error) {
      console.error('Error actualizando asistencia', error);
      alert('No se pudo actualizar la asistencia: ' + error.message);
    }
  }, [url, fetchAssistances, assistances]);

  const fetchStudentsByClass = useCallback(async (classID) => {
    try {
      const response = await axios.get(`${url}/api/students/class/${classID}`);
      const data = response.data;
      setStudents(data);
      return data;
    } catch (error) {
      console.error("Error fetching students by class:", error);
      setStudents(null);
      return { error: "No se pudieron cargar los estudiantes" };
    }
  }, [url]);

  const fetchAssignments = useCallback(async (classID) => {
    try {
      const response = await axios.get(`${url}/api/assignments/class/${classID}`)
      setAssignments(response.data.assignments || []);
      return response.data.assignments || [];
    } catch (error) {
      console.error("Error fetching assignments by class:", error);
      setAssignments([]);
      return { error: "No se pudieron cargar las asignaciones" };
    }
  }, [url]);

  const addAssignment = useCallback(async (assignmentData, classID) => {
    try {
      const response = await axios.post(`${url}/api/assignments`, assignmentData);
      if (response.data && response.data.success) {
        await fetchAssignments(classID);
        return response.data;
      } else {
        throw new Error('Error al agregar la asignación');
      }
    } catch (error) {
      console.error("Error adding assignment:", error);
      return { error: "No se pudo agregar la asignación" };
    }
  }, [url, fetchAssignments]);

  const updateAssignment = useCallback(async (assignmentId, assignmentData, classID) => {
    try {
      const response = await axios.put(`${url}/api/assignments/edit/${assignmentId}`, assignmentData);
      if (response.data && response.data.success) {
        await fetchAssignments(classID);
        return response.data;
      } else {
        throw new Error('Error al actualizar la asignación');
      }
    } catch (error) {
      console.error("Error updating assignment:", error);
      return { error: "No se pudo actualizar la asignación" };
    }
  }, [url, fetchAssignments]);

  const deleteAssignment = useCallback(async (assignmentId, classID) => {
    try {
      const response = await axios.delete(`${url}/api/assignments/${assignmentId}`);
      if (response.status === 204) {
        await fetchAssignments(classID);
        return { success: true };
      } else {
        throw new Error('Error al eliminar la asignación');
      }
    } catch (error) {
      console.error("Error deleting assignment:", error);
      return { error: "No se pudo eliminar la asignación" };
    }
  }, [url, fetchAssignments]);

  const fetchGrades = useCallback(async (classID) => {
    try {
      const response = await axios.get(`${url}/api/grades/class/${classID}`);
      setGrades(response.data.grades || []);
      return response.data.grades || [];
    } catch (error) {
      console.error("Error fetching grades by class:", error);
      setGrades([]);
      return { error: "No se pudieron cargar las notas" };
    }
  }, [url]);

  const addGrade = useCallback(async (gradeData, classID) => {
    try {
      const response = await axios.post(`${url}/api/grades`, gradeData);
      if (response.data && response.data.success) {
        await fetchGrades(classID);
        return response.data;
      } else {
        throw new Error('Error al agregar la nota');
      }
    } catch (error) {
      console.error("Error adding grade:", error);
      return { error: "No se pudo agregar la nota" };
    }
  }, [url, fetchGrades]);

  const updateGrade = useCallback(async (gradeId, gradeData, classID) => {
    try {
      const response = await axios.put(`${url}/api/grades/edit/${gradeId}`, gradeData);
      if (response.data && response.data.success) {
        await fetchGrades(classID);
        return response.data;
      } else {
        throw new Error('Error al actualizar la nota');
      }
    } catch (error) {
      console.error("Error updating grade:", error);
      return { error: "No se pudo actualizar la nota" };
    }
  }, [url, fetchGrades]);

  const deleteGrade = useCallback(async (gradeId, classID) => {
    try {
      const response = await axios.delete(`${url}/api/grades/${gradeId}`);
      if (response.status === 204) {
        await fetchGrades(classID);
        return { success: true };
      } else {
        throw new Error('Error al eliminar la nota');
      }
    } catch (error) {
      console.error("Error deleting grade:", error);
      return { error: "No se pudo eliminar la nota" };
    }
  }, [url, fetchGrades]);

  const fetchStudentGrades = useCallback(async (classID, assignmentID) => {
    try {
      const response = await axios.get(`${url}/api/grades/class/${classID}/assignment/${assignmentID}`);
      setStudentGrades(response.data || []);
    } catch (error) {
      console.error('Error fetching student grades:', error);
    }
  }, [url]);

  const upsertStudentGrade = useCallback(async (classID, assignmentID, studentTuitionId, gradeData) => {
    try {
      let response;
      if (gradeData.gradeid) {
        response = await axios.put(`${url}/api/grades/${gradeData.gradeid}`, gradeData);
      } else {
        gradeData.level_classesid = classID;
        gradeData.assignmentid = assignmentID;
        gradeData.student_tuitionid = studentTuitionId;
        response = await axios.post(`${url}/api/grades`, gradeData);
      }

      if (response.data && response.data.success) {
        await fetchStudentGrades(classID, assignmentID);
        return response.data;
      } else {
        throw new Error('Error al upsert la nota');
      }
    } catch (error) {
      console.error("Error upserting student grade:", error);
      return { error: "No se pudo upsert la nota" };
    }
  }, [url, fetchStudentGrades]);

  const clearSubjectData = useCallback(() => {
    setAssistances([]);
    setStudents(null);
    setAssignments([]);
    setGrades([]);
    setStudentGrades([]);
  }, []);

  const contextValue = {
    assistances,
    fetchAssistances,
    updateAssistanceStatus,
    students,
    fetchStudentsByClass,
    assignments,
    fetchAssignments,
    addAssignment,
    updateAssignment,
    deleteAssignment,
    grades,
    fetchGrades,
    addGrade,
    updateGrade,
    deleteGrade,
    studentGrades,
    fetchStudentGrades,
    upsertStudentGrade,
    selectedSubject,
    setSelectedSubject,
    clearSubjectData
  };

  return (
    <SchoolContext.Provider value={contextValue}>
      {props.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;