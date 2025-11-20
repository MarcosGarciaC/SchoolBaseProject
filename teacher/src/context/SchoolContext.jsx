// SchoolContext.jsx
import React from 'react';
import axios from 'axios';
import { useState, useCallback } from "react";

export const SchoolContext = React.createContext(null);

const SchoolContextProvider = (props) => {
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const [assistances, setAssistances] = useState([]);

  const fetchAssistances = useCallback(
    async (classID, schoolLevelID, selectedDate = null) => {
      try {
        const query = new URLSearchParams();

        // Parámetros obligatorios
        query.append("schoolLevelId", schoolLevelID);

        // Usar startDate y endDate como espera el endpoint
        if (selectedDate) {
          query.append("startDate", selectedDate);
          query.append("endDate", selectedDate);
        } else {
          const today = new Date().toISOString().split('T')[0];
          query.append("startDate", today);
          query.append("endDate", today);
        }

        console.log("🔍 Fetching assistances with params:", query.toString());

        const response = await axios.get(
          `${url}/api/assistances/level-class/${classID}/current-year?${query.toString()}`
        );

        setAssistances(response.data);
      } catch (error) {
        console.error("Error fetching class assistances", error);
        setAssistances([]);
      }
    },
    [url]
  );

  const updateAssistanceStatus = useCallback(async (levelClassId, studentId, newStatus) => {
    try {
      const today = new Date().toISOString().split('T')[0];

      // Buscar si ya existe una asistencia para hoy
      const existingRecord = assistances.find(
        record => record.studentid === studentId && record.lastAssistanceDate === today
      );

      if (existingRecord && existingRecord.assistanceid) {
        // Actualizar asistencia existente
        await axios.put(`${url}/api/assistances/${existingRecord.assistanceid}`, {
          status: newStatus,
          assistance_date: today
        });
      } else {
        // Crear nueva asistencia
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

      // Recargar las asistencias
      await fetchAssistances(levelClassId, 1, today);

    } catch (error) {
      console.error('Error actualizando asistencia', error);
      alert('No se pudo actualizar la asistencia: ' + (error.response?.data?.message || error.message));
    }
  }, [url, fetchAssistances, assistances]);

  const [students, setStudents] = useState(null);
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

  const [assignments, setAssignments] = useState([]);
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
        // Refetch assignments for the class after adding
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
        // Refetch assignments for the class after updating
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
        // Refetch assignments for the class after deleting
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

  const [grades, setGrades] = useState([]);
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

  const [studentGrades, setStudentGrades] = useState([]);
  const fetchStudentGrades = useCallback(async (classID, assignmentID) => {
    try {
      const response = await axios.get(`${url}/api/grades/class/${classID}/assignment/${assignmentID}`);
      setStudentGrades(response.data || []);
    } catch (error) {
      console.error('Error fetching student grades:', error);
    }
  }, [url]);

  const upsertStudentGrade = useCallback(async (classID, assignmentID, studentTuitionId, formData) => {
    try {
      const gradeData = {
        grade_max: formData.grade_max ? Number(formData.grade_max) : null,
        grade: formData.grade ? Number(formData.grade) : null,
        feedback: formData.feedback || null,
      };

      let response;
      if (formData.gradeid) {
        gradeData.gradeid = formData.gradeid;
        response = await axios.put(`${url}/api/grades/${formData.gradeid}`, gradeData);
      } else {
        const assignment = assignments.find(a => a.assignmentid === assignmentID);
        if (!assignment) {
          throw new Error('Assignment not found');
        }
        gradeData.evaluation_type = assignment.description || 'N/A';
        gradeData.evaluative_cut = assignment.semester_cut || 'I P';
        gradeData.grade_max = gradeData.grade_max ?? assignment.max_score;
        gradeData.level_classesid = classID;
        gradeData.assignmentid = assignmentID;
        gradeData.student_tuitionid = studentTuitionId;
        response = await axios.post(`${url}/api/grades`, gradeData);
      }
      if (response.status >= 200 && response.status < 300) {
        await fetchStudentGrades(classID, assignmentID);
        return response.data;
      } else {
        throw new Error(`Error al upsert la nota: Server returned status ${response.status}`);
      }
    } catch (error) {
      console.error("Error upserting student grade:", error);
      if (error.response) {
        console.error('Server response:', error.response.data);
      }
      return { error: "No se pudo upsert la nota" };
    }
  }, [url, fetchStudentGrades, assignments]);

  const [genders, setGenders] = useState(null);
  const fetchGenders = useCallback(async (levelClassId) => {
    try {
      const response = await axios.get(`${url}/api/students/gender-count/${levelClassId}`);

      // Ajusta según lo que realmente devuelve tu backend
      const genderData = response.data.gender_count || response.data;

      setGenders(genderData);
      console.log("Géneros cargados:", genderData);

    } catch (error) {
      console.error("Error fetching genders:", error.response?.data || error);
      setGenders({ male: 0, female: 0, total: 0 });
    }
  }, [url]);


  const [teacherClasses, setTeacherClasses] = useState(null);
  const fetchTeacherClasses = useCallback(async (teacherId) => {
    try {
      const response = await axios.get(`${url}/api/teacher-classes/teachers-with-classes/${teacherId}`)
      setTeacherClasses(response);
    } catch (error) {
      console.error('Error fetching teacher Classes: ', error);
    }
  }, [url])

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
    debugInfo: {
      lastFetch: new Date().toISOString(),
      currentAssistancesCount: assistances.length
    },
    genders,
    fetchGenders,
    teacherClasses,
    fetchTeacherClasses
  };

  return (
    <SchoolContext.Provider value={contextValue}>
      {props.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;