import React, { useContext, useEffect } from 'react';
import './TeachersPage.css';
import { SchoolContext } from '../../context/SchoolContext.jsx';

const TeachersPage = () => {
  const school_levelId = localStorage.getItem('school_level');
  const { teachersInfo, fetchTeacherInfo } = useContext(SchoolContext);
  const { guiderTeacher, fetchGuiderTeacher } = useContext(SchoolContext);

  useEffect(() => {
    if (school_levelId) {
      fetchTeacherInfo(school_levelId);
      fetchGuiderTeacher(school_levelId);
    }
  }, [school_levelId]);

  if (!teachersInfo) {
    return <div className="loading-spinner"></div>;
  }

  return (
    <div className="dashboard-teachers">
      <div className="teachers-content">
        <div className="teachers-column">
          <div className='general-info'>
            <div className="page-title">
              <h1>MAESTROS Y CONTACTOS</h1>
            </div>
            <div className="teachers-count">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                fill="currentColor"
                className="bi bi-people-fill"
                viewBox="0 0 16 16"
              >
                <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6" />
              </svg>
              <div className="count-wrapper">
                <h2>{teachersInfo.length}</h2>
                <p>{teachersInfo.length === 1 ? 'Maestro' : 'Maestros'}</p>
              </div>
            </div>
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
                    <img className='teacher-image' alt={teacherItem.photo} src={teacherItem.photo} />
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
                      <strong>Correo:</strong> {teacherItem.email_address || 'N/A'}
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
        <div className="avg-grade">
          <h2>MAESTRO GUIA</h2>
          <img className='teacher-responsable-img' src={guiderTeacher.photo}>
          </img>
          <div className="avg-grade__details">
            <p>
              <strong>Nombre completo: </strong>
              {guiderTeacher?.fullName || 'N/A'}
            </p>
            <p>
              <strong>Aula guíada: </strong>
              {guiderTeacher?.classrooms || 'N/A'}
            </p>
            <p>
              <strong>Tel: </strong>
              {guiderTeacher?.phoneNumber || 'N/A'}
            </p>
            <p>
              <strong>Correo: </strong>
              {guiderTeacher?.email || 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeachersPage;