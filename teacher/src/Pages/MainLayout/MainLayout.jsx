//Página creada para visualizar la clase seleccionada y para cambiar de clase
import React, { useContext } from 'react';
import { SchoolContext } from '../../context/SchoolContext';
import { AuthContext } from '../../context/AuthContext'; // ← Importar AuthContext
import SubjectSelectionPage from '../SubjectSelectionPage/SubjectSelectionPage';
import DashboardPage from '../DashboardPage/DashboardPage';
import StudentsPage from '../StudentsPage/StudentsPage';
import AssignmentPage from '../AssignmentPage/AssignmentPage';
import './MainLayout.css';

const MainLayout = () => {
  const { selectedSubject, setSelectedSubject, clearSubjectData } = useContext(SchoolContext);
  const { teacher } = useContext(AuthContext); 

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    clearSubjectData();
  };

  const handleBackToSubjects = () => {
    setSelectedSubject(null);
    clearSubjectData();
  };

  if (!selectedSubject) {
    return <SubjectSelectionPage />;
  }

  // Determinar qué componente mostrar basado en la ruta actual
  const renderContent = () => {
    const path = window.location.pathname;
    
    if (path.includes('/students')) {
      return <StudentsPage />;
    } else if (path.includes('/assignments')) {
      return <AssignmentPage />;
    } else {
      // Por defecto mostrar dashboard
      return <DashboardPage />;
    }
  };

  return (
    <div className="main-layout">
      <header className="layout-header">
        <div className="header-left">
          <button className="back-button" onClick={handleBackToSubjects}>
            ← Volver a asignaturas
          </button>
          <h1>{selectedSubject.name} - {selectedSubject.grade}</h1>
        </div>
      </header>

      <main className="layout-content">
        {renderContent()}
      </main>
    </div>
  );
};

export default MainLayout;