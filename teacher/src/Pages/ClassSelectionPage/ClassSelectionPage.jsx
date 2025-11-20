import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ClassSelectionPage.css';

const ClassSelectionPage = () => {
  const [selectedClass, setSelectedClass] = useState('');
  const navigate = useNavigate();

  const classes = [
    { id: '1', name: 'Matemáticas Avanzadas', teacher: 'Prof. García' },
    { id: '2', name: 'Física I', teacher: 'Prof. Martínez' },
    { id: '3', name: 'Programación', teacher: 'Prof. López' },
    { id: '4', name: 'Historia Universal', teacher: 'Prof. Rodríguez' },
    { id: '5', name: 'Química Orgánica', teacher: 'Prof. Hernández' },
  ];

  const handleClassSelect = (classItem) => {
    setSelectedClass(classItem.id);
    localStorage.setItem('selectedClass', classItem.id);
    localStorage.setItem('selectedClassName', classItem.name);
    
    navigate('/');
  };

  return (
    <div className="class-selection-overlay">
      <div className="class-selection-modal">
        <div className="class-selection-header">
          <h1>Selecciona una clase</h1>
          <p>Elige la clase a la que deseas acceder</p>
        </div>
        
        <div className="classes-grid">
          {classes.map((classItem) => (
            <div
              key={classItem.id}
              className={`class-card ${selectedClass === classItem.id ? 'selected' : ''}`}
              onClick={() => handleClassSelect(classItem)}
            >
              <div className="class-icon">
              </div>
              <div className="class-info">
                <h3>{classItem.name}</h3>
                <p>{classItem.teacher}</p>
              </div>
              {selectedClass === classItem.id && (
                <div className="selected-indicator">✓</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClassSelectionPage;