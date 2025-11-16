//Página creada para que cuando un profesor se loguee le aparezcan todas sus clases asociadas
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { SchoolContext } from '../../context/SchoolContext';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import './SubjectSelectionPage.css';

const SubjectSelectionPage = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { setSelectedSubject, clearSubjectData } = useContext(SchoolContext);
  const { teacher, isAuthenticated } = useContext(AuthContext); // ← Cambiar a teacher
  const navigate = useNavigate();

  // DEBUG: Ver qué hay en el teacher
  console.log('Teacher en SubjectSelectionPage:', teacher);
  console.log('isAuthenticated:', isAuthenticated);

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // DEBUG: Verificar valores
        console.log('teacher:', teacher);
        console.log('teacher.userid:', teacher?.userid);
        console.log('teacher.teacherid:', teacher?.teacherid);
        
        if (!teacher || !teacher.userid) {
          throw new Error('Profesor no autenticado');
        }

        // Usar userid para la consulta
        const response = await axios.get(
          `${import.meta.env.VITE_LOCAL_HOST_API_URL}/api/teachers/user/${teacher.userid}/classes`
        );
        
        console.log('Respuesta de API:', response.data);
        setSubjects(response.data.classes);
        
      } catch (error) {
        console.error('Error cargando asignaturas:', error);
        setError('No se pudieron cargar las asignaturas');
        
        // Fallback a datos mock
        const mockSubjects = [
          { 
            id: 1, 
            name: 'Ciencias Naturales', 
            description: 'Clase de ciencias', 
            grade: 'Séptimo Grado', 
            level: 'Secundaria' 
          },
          { 
            id: 2, 
            name: 'Matemáticas', 
            description: 'Clase de matemáticas', 
            grade: 'Séptimo Grado', 
            level: 'Secundaria' 
          },
        ];
        setSubjects(mockSubjects);
      } finally {
        setLoading(false);
      }
    };
    
    // Solo cargar si hay un profesor autenticado
    if (isAuthenticated && teacher) {
      loadSubjects();
    } else {
      setLoading(false);
      setError('No hay profesor autenticado');
    }
  }, [teacher, isAuthenticated]);

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    clearSubjectData();
    navigate('/teacher/dashboard');
  };

  if (loading) {
    return (
      <div className="subject-selection-container">
        <div className="loading-subjects">
          <p>Cargando asignaturas...</p>
        </div>
      </div>
    );
  }

  if (error && subjects.length === 0) {
    return (
      <div className="subject-selection-container">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Reintentar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="subject-selection-container">
      <h1>Mis Asignaturas</h1>
      {error && (
        <div className="warning-message">
          <p>⚠️ {error}. Mostrando datos de ejemplo.</p>
        </div>
      )}
      <div className="subjects-grid">
        {subjects.map(subject => (
          <div 
            key={subject.id} 
            className="subject-card"
            onClick={() => handleSubjectSelect(subject)}
          >
            <h3>{subject.name}</h3>
            <p className="subject-grade">{subject.grade} - {subject.level}</p>
            {subject.description && subject.description !== 'N/A' && (
              <p className="subject-description">{subject.description}</p>
            )}
            <div className="subject-arrow">→</div>
          </div>
        ))}
        {subjects.length === 0 && !loading && (
          <div className="no-subjects">
            <p>No tienes asignaturas asignadas.</p>
            <p>Contacta al administrador del sistema.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubjectSelectionPage;