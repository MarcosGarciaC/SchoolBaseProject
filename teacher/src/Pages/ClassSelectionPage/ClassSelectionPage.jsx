import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import './ClassSelectionPage.css';
import { SchoolContext } from '../../context/SchoolContext.jsx';

const ClassSelectionPage = () => {
  const [selectedClass, setSelectedClass] = useState('');
  const navigate = useNavigate();

  const { teacherClasses, fetchTeacherClasses } = useContext(SchoolContext);

  const teacherID = localStorage.getItem('teacherID'); 
  // Asegúrate que guardas esto en localStorage al logear

  // 🔹 Cargar clases del maestro al entrar a la página
  useEffect(() => {
    if (teacherID) {
      fetchTeacherClasses(teacherID);
    }
  }, [teacherID, fetchTeacherClasses]);


  const handleClassSelect = (classItem) => {
    setSelectedClass(classItem.level_classesID);

    localStorage.setItem('selectedClass', classItem.level_classesID);
    localStorage.setItem('selectedClassName', classItem.full_class_name);
    localStorage.setItem('schoolLevelID', classItem.school_levelID);

    navigate('/');
  };

  // 🔹 Esperar que cargue la data
  if (!teacherClasses) return <div>Cargando clases...</div>;

  // 🔹 Si guardaste response entero, los datos están en teacherClasses.data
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
