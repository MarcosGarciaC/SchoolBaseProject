import React, { useContext, useEffect } from 'react';
import './PersonalInfo.css';
import { SchoolContext } from '../../context/SchoolContext.jsx';

const PersonalInfo = () => {
  const {
    student,
    getStudentById,
    studentClasses,
    fetchStudentClasses,
    studentTutors,
    fetchStudentTutors,
    studentDiscounts,
    fetchStudentDiscounts
  } = useContext(SchoolContext);

  const studentId = localStorage.getItem('studentID');

  useEffect(() => {
    const loadData = async () => {
      await getStudentById(studentId);
      await fetchStudentClasses(studentId);
      await fetchStudentTutors(studentId);
      await fetchStudentDiscounts(studentId)
    };
    loadData();
  }, []);


  if (!student || !studentClasses || !studentTutors || !studentDiscounts) {
    return <div>Cargando...</div>;
  }

  const fullFirstName = `${student.first_name || ''} ${student.middle_name || ''}`.trim();
  const fullLastName = `${student.last_name || ''} ${student.second_last_name || ''}`.trim();
  const academicYear = new Date(studentClasses.tuition_date).getFullYear();

  return (
    <div className='personal-info__box'>
      <div className="general-personal__info">
        <div className="heading-info">
          <h1>{student.code_MINED}</h1>
        </div>

        <div className="specific-info">
          <div className="specific-info__left">
            <p>Matricula: Año lectivo {academicYear}</p>
            <p>Ultimo mes pagado: {studentClasses.last_paid_month || 'Enero'}</p>
            <p>Derecho a examen: {studentClasses.has_exam_right ? 'Sí' : 'No'}</p>
          </div>
          <div className="specific-info__right">
            <p>Nivel o grado que cursa: {studentClasses.grade}</p>
            <p>Beca: {studentClasses.scholarship ? 'Sí' : 'No'}</p>
            <p>Descuento: {studentDiscounts?.discounts?.[0]?.type || 'Ninguno'} ({studentDiscounts?.discounts?.[0]?.percent * 100}%)</p>
          </div>
        </div>
      </div>

      <div className="information-apart">
        <form className="personal-form" onSubmit={e => e.preventDefault()}>
          {/* Datos personales */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">Nombres</label>
              <input id="firstName" type="text" value={fullFirstName} readOnly />
            </div>
            <div className="form-group">
              <label htmlFor="lastName">Apellidos</label>
              <input id="lastName" type="text" value={fullLastName} readOnly />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="birthDate">Fecha de Nacimiento</label>
              <input id="birthDate" type="date" value={student.birth_date || ''} readOnly />
            </div>
            <div className="form-group">
              <label htmlFor="allergies">Enfermedades o alergias</label>
              <textarea id="allergies" rows={1} value={student.illnesses || ''} readOnly />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group full-width">
              <label htmlFor="contact">Número de contacto</label>
              <input id="contact" type="tel" value={student.phone_number || ''} readOnly />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group full-width">
              <label htmlFor="address">Dirección</label>
              <textarea id="address" rows={2} value={student.home_address || ''} readOnly />
            </div>
          </div>

          {/* Tutores */}
          <div className="form-row">
            <div className="form-group full-width tutors-section">
              <label>Tutores</label>
              {studentTutors.length > 0 ? (
                studentTutors.map((tutor, index) => (
                  <div key={index} className="tutor-row">
                    <input
                      className="tutor-name"
                      value={`${tutor.first_name || ''} ${tutor.middle_name || ''} ${tutor.last_name || ''} ${tutor.second_last_name || ''}`.trim()}
                      readOnly
                    />
                    <input
                      className="tutor-phone"
                      value={tutor.phone_number || ''}
                      readOnly
                    />
                    <input
                      className="tutor-phone"
                      value={tutor.email_address || ''}
                      readOnly
                    />
                    <input
                      className="tutor-phone"
                      value={tutor.relationship || ''}
                      readOnly
                    />
                    <hr/>
                  </div>
                  
                ))
              ) : (
                <p>No hay tutores registrados.</p>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PersonalInfo; 
