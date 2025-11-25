import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import './ClassSelectionPage.css';
import { SchoolContext } from '../../context/SchoolContext.jsx';

const ClassSelectionPage = () => {
  const [selectedClass, setSelectedClass] = useState('');
  const navigate = useNavigate();

  const { teacherClasses, fetchTeacherClasses } = useContext(SchoolContext);

  const teacherID = sessionStorage.getItem('teacherID');

  useEffect(() => {
    if (teacherID) {
      fetchTeacherClasses(teacherID);
    }
  }, [teacherID, fetchTeacherClasses]);

  const handleClassSelect = (classItem) => {
    setSelectedClass(classItem.level_classesID);

    // Enviar datos mediante state de React Router Y guardar en localStorage
    const classData = {
      selectedClass: classItem.level_classesID,
      selectedClassName: classItem.full_class_name,
      schoolLevelID: classItem.school_levelID
    };

    // Guardar en localStorage para persistencia
    sessionStorage.setItem('selectedClass', classItem.level_classesID);
    localStorage.setItem('selectedClassName', classItem.full_class_name);
    localStorage.setItem('schoolLevelID', classItem.school_levelID);

    // Navegar con state
    navigate('/', { state: classData });
  };

  if (!teacherClasses) return <div>Cargando clases...</div>;

  const classes = teacherClasses.data?.classes || [];

  return (
    <div className="class-selection-overlay">
      <div className="class-selection-modal">
        <div className="class-selection-header">
          <h1>Selecciona una clase</h1>
          <p>Elige la clase a la que deseas acceder</p>
        </div>

        <div className="classes-grid">
          {classes.length === 0 ? (
            <p>No tienes clases asignadas.</p>
          ) : (
            classes.map((classItem) => (
              <div
                key={classItem.level_classesID}
                className={`class-card ${
                  selectedClass === classItem.level_classesID ? 'selected' : ''
                }`}
                onClick={() => handleClassSelect(classItem)}
              >
                <div className="class-info">
                  <h3>{classItem.class_name}</h3>
                  <p>{classItem.grade} - {classItem.level}</p>
                </div>

                {selectedClass === classItem.level_classesID && (
                  <div className="selected-indicator">✓</div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassSelectionPage;