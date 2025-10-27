import React, { useContext, useEffect } from 'react';
import './TeachersPage.css';
import { SchoolContext } from '../../context/SchoolContext.jsx';

const TeachersPage = () => {
  const school_levelId = localStorage.getItem('school_level');
  const { teachersInfo, fetchTeacherInfo } = useContext(SchoolContext);

  useEffect(() => {
    if (school_levelId) {
      fetchTeacherInfo(school_levelId);
    }
  }, [school_levelId]);

  if (!teachersInfo) {
    return <div className="loading-spinner"></div>;
  }

  return (
    <div className="dashboard-teachers">
      <div className='general-info'>
        <h1>Maestros y contactos</h1>
        <h1 >{teachersInfo.length} {teachersInfo.length === 1 ? 'Maestro' : 'Maestros'}</h1>
      </div>
      <div className="teachers-dashboard">
        <div className="search-wrapper">
          <input className="search-box" placeholder="Buscar maestro" />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            fill="currentColor"
            className="bi bi-search"
            viewBox="0 0 16 16"
          >
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
          </svg>
        </div>
        <div className="teachers-list">
          {teachersInfo.length > 0 ? (
            teachersInfo.map((teacherItem) => (
              <div key={teacherItem.teacherID} className="teacher-card">
                <div className="circle-image-wrapper">
                  <img
                    className="circle-image"
                    src=""
                    alt={teacherItem.first_name}
                  />
                </div>
                <div className="teachers-data">
                  <p className="p-teacher-name">
                    {teacherItem.first_name} {teacherItem.middle_name} {''}
                    {teacherItem.last_name} {teacherItem.second_last_name}
                  </p>
                  <p className="p-details">
                    <strong>Clases relacionadas:</strong>{' '}
                    {teacherItem.classes?.length > 0
                      ? teacherItem.classes.map((c) => c.class_name).join(', ')
                      : 'Sin clases asignadas'}
                  </p>
                  <p className="p-details">
                    <strong>Tel:</strong> {teacherItem.phone_number || 'N/A'}
                  </p>
                  <p className="p-details">
                    <strong>Correo:</strong> {teacherItem.gmail || 'N/A'}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="no-results">No se encontraron maestros</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeachersPage;