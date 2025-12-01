import React, { useState, useEffect, useContext } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { SchoolContext } from '../../context/SchoolContext'
import './UpdateStudent.css'

const UpdateStudent = () => {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState({})
  
  // Estado principal con todos los datos del estudiante
  const [studentData, setStudentData] = useState({
    // Datos del estudiante
    studentid: '',
    first_name: '',
    middle_name: '',
    last_name: '',
    second_last_name: '',
    gender: 'M',
    birth_date: '',
    home_address: '',
    illnesses: '',
    phone_number: '',
    photo: null,
    student_status: true,
    code_MINED: '',
    
    // Datos del usuario
    userid: '',
    user_name: '',
    user_type: '',
    password: '',
    
    // Datos de los tutores (array para múltiples tutores)
    tutors: []
  })

  // Validation helpers
  const hasAtLeastNVowelsAndConsonants = (name, minLen = 3, minVowels = 1, minConsonants = 2) => {
    if (!name || name.trim().length < minLen) return false;
    const s = name.toLowerCase().replace(/[^a-záéíóúüñ]/g, '');
    const vowels = (s.match(/[aeiouáéíóúü]/g) || []).length;
    const consonants = (s.match(/[bcdfghjklmnpqrstvwxyzñ]/g) || []).length;
    return vowels >= minVowels && consonants >= minConsonants;
  }

  const validatePhone = (phone) => {
    if (!phone) return false;
    // Formatos aceptados: +5057xxxxxxx, +5052xxxxxxx, 5055xxxxxxx
    const re = /^(\+?505[2578]\d{7})$/;
    return re.test(phone.replace(/\s/g, ''));
  }

  const validateDOB = (dob) => {
    if (!dob) return false;
    const birth = new Date(dob);
    if (isNaN(birth)) return false;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age >= 3 && age <= 30;
  }

  const validateCedula = (ced) => {
    if (!ced) return false;
    // Solo validar que tenga exactamente 16 caracteres
    return ced.length === 16;
  }

  const validateEmail = (email) => {
    if (!email) return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  const validatePassword = (pw) => {
    if (!pw) return false;
    // min 8 chars, at least 1 upper, 1 lower, 1 digit, 1 special
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    return re.test(pw);
  }

  const computeMINED = (studentObj) => {
    if (!studentObj) return '';
    
    // Obtener iniciales de todos los nombres que tengan valor
    const names = [
      studentObj.first_name, 
      studentObj.middle_name, 
      studentObj.last_name, 
      studentObj.second_last_name
    ];
    
    const initials = names
      .filter(name => name && name.trim().length > 0)
      .map(name => name.trim()[0].toUpperCase())
      .join('');
    
    // Formatear fecha DDMMYY
    let ddmmyy = '';
    if (studentObj.birth_date) {
      const d = new Date(studentObj.birth_date);
      if (!isNaN(d)) {
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yy = String(d.getFullYear()).slice(-2);
        ddmmyy = `${dd}${mm}${yy}`;
      }
    }
    
    // Número único de 7 dígitos
    const uniq = String(Date.now() % 10000000).padStart(7, '0');
    
    return `${initials}-${ddmmyy}-${uniq}`;
  }

  // Cargar datos del estudiante
  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true)
        // Usar fetchUpStudent del contexto para poblar upStudent
        if (fetchUpStudent && studentId) {
          await fetchUpStudent(studentId)
        }
      } catch (error) {
        console.error('Error cargando datos del estudiante:', error)
        alert('Error al cargar los datos del estudiante')
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [studentId])

  // Cuando upStudent en contexto cambia, mapearlo a studentData local
  const { upStudent, fetchUpStudent, updateStudentBasic, updateTutorById, updateUserById, fetchStudents } = useContext(SchoolContext)

  useEffect(() => {
    if (!upStudent || !upStudent.student) return

    const s = upStudent.student
    const u = upStudent.user || {}
    const tutorsFromApi = upStudent.tutors || []

    const mappedTutors = tutorsFromApi.map(t => ({
      tutorid: t.tutorid || Date.now(),
      tutor_first_name: t.first_name || '',
      tutor_middle_name: t.middle_name || '',
      tutor_last_name: t.last_name || '',
      tutor_second_last_name: t.second_last_name || '',
      profession: t.profession || '',
      identification_card: t.identification_card || t.identification_card || '',
      tutor_gender: t.gender || 'M',
      work_place: t.work_place || '',
      relationship: t.relationship || '',
      tutor_home_address: t.home_address || t.home_address || '',
      tutor_email: t.email_address || '',
      tutor_phone: t.phone_number || ''
    }))

    setStudentData({
      studentid: s.studentid,
      first_name: s.first_name || '',
      middle_name: s.middle_name || '',
      last_name: s.last_name || '',
      second_last_name: s.second_last_name || '',
      gender: s.gender || 'M',
      birth_date: s.birth_date || '',
      home_address: s.home_address || '',
      illnesses: s.illnesses || '',
      phone_number: s.phone_number || '',
      photo: s.photo || null,
      student_status: typeof s.status !== 'undefined' ? s.status : true,
      code_MINED: s.code_MINED || '',
      userid: u.userid || '',
      user_name: u.user_name || '',
      user_type: u.user_type || '',
      password: '',
      tutors: mappedTutors
    })
  }, [upStudent])

  // Recompute MINED code cuando cambian nombres o fecha de nacimiento
  useEffect(() => {
    if (studentData.first_name || studentData.last_name || studentData.birth_date) {
      const newMinedCode = computeMINED(studentData);
      setStudentData(prev => ({
        ...prev,
        code_MINED: newMinedCode
      }));
    }
  }, [studentData.first_name, studentData.middle_name, studentData.last_name, studentData.second_last_name, studentData.birth_date]);

  // Manejar cambios en los datos del estudiante
  const handleStudentChange = (field, value) => {
    setStudentData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Manejar cambios en los datos de un tutor específico
  const handleTutorChange = (tutorIndex, field, value) => {
    setStudentData(prev => ({
      ...prev,
      tutors: prev.tutors.map((tutor, index) => 
        index === tutorIndex ? { ...tutor, [field]: value } : tutor
      )
    }))
  }

  // Agregar nuevo tutor
  const addTutor = () => {
    const newTutor = {
      tutorid: Date.now(), // ID temporal para nuevos tutores
      tutor_first_name: '',
      tutor_middle_name: '',
      tutor_last_name: '',
      tutor_second_last_name: '',
      profession: '',
      identification_card: '',
      tutor_gender: 'M',
      work_place: '',
      relationship: 'Otro',
      tutor_home_address: '',
      tutor_email: '',
      tutor_phone: ''
    }
    
    setStudentData(prev => ({
      ...prev,
      tutors: [...prev.tutors, newTutor]
    }))
  }

  // Eliminar tutor
  const removeTutor = (tutorIndex) => {
    if (studentData.tutors.length > 1) {
      setStudentData(prev => ({
        ...prev,
        tutors: prev.tutors.filter((_, index) => index !== tutorIndex)
      }))
    }
  }

  // Manejar cambio de archivo de foto
  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setStudentData(prev => ({
        ...prev,
        photo: file
      }))
    }
  }

  // Validar todos los datos antes de enviar
  const validateForm = () => {
    const newErrors = {};

    // Validación de nombres del estudiante
    if (!hasAtLeastNVowelsAndConsonants(studentData.first_name)) {
      newErrors.first_name = 'Primer nombre inválido: mínimo 3 letras, 1 vocal y 2 consonantes.';
    }
    if (!hasAtLeastNVowelsAndConsonants(studentData.last_name)) {
      newErrors.last_name = 'Primer apellido inválido: mínimo 3 letras, 1 vocal y 2 consonantes.';
    }

    // Validación de fecha de nacimiento
    if (!validateDOB(studentData.birth_date)) {
      newErrors.birth_date = 'Fecha de nacimiento inválida: debe tener entre 3 y 30 años.';
    }

    // Validación de teléfono del estudiante
    if (studentData.phone_number && !validatePhone(studentData.phone_number)) {
      newErrors.phone_number = 'Teléfono inválido. Ej: +5057xxxxxxx, +5052xxxxxxx, 5055xxxxxxx';
    }

    // Validación de email del usuario
    if (studentData.user_name && !validateEmail(studentData.user_name)) {
      newErrors.user_name = 'El nombre de usuario debe tener formato de correo válido.';
    }

    // Validación de contraseña (solo si se está cambiando)
    if (studentData.password && !validatePassword(studentData.password)) {
      newErrors.password = 'Contraseña insegura: mínimo 8 caracteres, incluir mayúscula, minúscula, número y símbolo.';
    }

    // Validación de cédulas de tutores
    studentData.tutors.forEach((tutor, index) => {
      if (tutor.identification_card && !validateCedula(tutor.identification_card)) {
        newErrors[`tutor_cedula_${index}`] = 'Cédula inválida: debe tener exactamente 16 caracteres.';
      }
      if (tutor.tutor_email && !validateEmail(tutor.tutor_email)) {
        newErrors[`tutor_email_${index}`] = 'Email de tutor inválido.';
      }
    });

    return newErrors;
  }

  // Enviar datos actualizados
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validar formulario
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSaving(true)
    
    try {
      // Build student payload
      const studentPayload = {
        first_name: studentData.first_name,
        middle_name: studentData.middle_name,
        last_name: studentData.last_name,
        second_last_name: studentData.second_last_name,
        gender: studentData.gender,
        birth_date: studentData.birth_date,
        home_address: studentData.home_address,
        illnesses: studentData.illnesses,
        phone_number: studentData.phone_number,
        status: studentData.student_status,
        code_MINED: studentData.code_MINED
      }

      // 1) Update student basic (uses multipart route, handles photo if provided)
      if (updateStudentBasic) {
        await updateStudentBasic(studentData.studentid, studentPayload, studentData.photo && typeof studentData.photo !== 'string' ? studentData.photo : null)
      }

      // 2) Update user if exists in upStudent
      if (upStudent && upStudent.user && updateUserById) {
        const userid = upStudent.user.userid
        const userUpdates = {}
        if (studentData.user_name && studentData.user_name !== upStudent.user.user_name) userUpdates.user_name = studentData.user_name
        if (studentData.password && studentData.password.length > 0) userUpdates.password = studentData.password
        if (Object.keys(userUpdates).length > 0) {
          await updateUserById(userid, userUpdates)
        }
      }

      // 3) Update tutors: match by index with upStudent.tutors (IDs come from fetchUpStudent)
      if (Array.isArray(studentData.tutors) && Array.isArray(upStudent?.tutors) && updateTutorById) {
        for (let i = 0; i < studentData.tutors.length; i++) {
          const localTutor = studentData.tutors[i]
          const apiTutor = upStudent.tutors[i]
          if (apiTutor && apiTutor.tutorid) {
            const tutorUpdates = {
              first_name: localTutor.tutor_first_name,
              middle_name: localTutor.tutor_middle_name,
              last_name: localTutor.tutor_last_name,
              second_last_name: localTutor.tutor_second_last_name,
              profession: localTutor.profession,
              identification_card: localTutor.identification_card,
              gender: localTutor.tutor_gender,
              work_place: localTutor.work_place,
              relationship: localTutor.relationship,
              home_address: localTutor.tutor_home_address,
              email_address: localTutor.tutor_email,
              phone_number: localTutor.tutor_phone
            }

            await updateTutorById(apiTutor.tutorid, tutorUpdates)
          }
        }
      }

      // Refresh lists and navigate back
      if (fetchStudents) await fetchStudents()

      alert('Estudiante actualizado exitosamente')
      navigate('/students')
    } catch (error) {
      console.error('Error actualizando estudiante:', error)
      alert('Error al actualizar el estudiante')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/students')
  }

  if (isLoading) {
    return (
      <div className="update-student-page">
        <div className="loading">Cargando datos del estudiante...</div>
      </div>
    )
  }

  return (
    <div className="update-student-page">
      <header className="update-student-header">
        <h1>Actualizar Estudiante</h1>
        <div className="header-actions">
          <button 
            type="button" 
            className="btn ghost" 
            onClick={handleCancel}
            disabled={isSaving}
          >
            Cancelar
          </button>
          <button 
            type="button" 
            className="btn primary" 
            onClick={handleSubmit}
            disabled={isSaving}
          >
            {isSaving ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="update-student-form">
        {/* Información Básica del Estudiante */}
        <section className="form-section">
          <h2>Información Básica del Estudiante</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Primer Nombre *</label>
              <input
                type="text"
                value={studentData.first_name}
                onChange={(e) => handleStudentChange('first_name', e.target.value)}
                required
                disabled={isSaving}
                className={errors.first_name ? 'error' : ''}
              />
              {errors.first_name && <small className="error-text">{errors.first_name}</small>}
            </div>

            <div className="form-group">
              <label>Segundo Nombre</label>
              <input
                type="text"
                value={studentData.middle_name}
                onChange={(e) => handleStudentChange('middle_name', e.target.value)}
                disabled={isSaving}
              />
            </div>

            <div className="form-group">
              <label>Primer Apellido *</label>
              <input
                type="text"
                value={studentData.last_name}
                onChange={(e) => handleStudentChange('last_name', e.target.value)}
                required
                disabled={isSaving}
                className={errors.last_name ? 'error' : ''}
              />
              {errors.last_name && <small className="error-text">{errors.last_name}</small>}
            </div>

            <div className="form-group">
              <label>Segundo Apellido</label>
              <input
                type="text"
                value={studentData.second_last_name}
                onChange={(e) => handleStudentChange('second_last_name', e.target.value)}
                disabled={isSaving}
              />
            </div>

            <div className="form-group">
              <label>Género</label>
              <select
                value={studentData.gender}
                onChange={(e) => handleStudentChange('gender', e.target.value)}
                disabled={isSaving}
              >
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
            </div>

            <div className="form-group">
              <label>Fecha de Nacimiento *</label>
              <input
                type="date"
                value={studentData.birth_date}
                onChange={(e) => handleStudentChange('birth_date', e.target.value)}
                disabled={isSaving}
                className={errors.birth_date ? 'error' : ''}
              />
              {errors.birth_date && <small className="error-text">{errors.birth_date}</small>}
            </div>

            <div className="form-group full-width">
              <label>Dirección</label>
              <input
                type="text"
                value={studentData.home_address}
                onChange={(e) => handleStudentChange('home_address', e.target.value)}
                disabled={isSaving}
                placeholder="Dirección completa"
              />
            </div>

            <div className="form-group">
              <label>Teléfono</label>
              <input
                type="tel"
                value={studentData.phone_number}
                onChange={(e) => handleStudentChange('phone_number', e.target.value)}
                disabled={isSaving}
                placeholder="+50575551234"
                className={errors.phone_number ? 'error' : ''}
              />
              {errors.phone_number && <small className="error-text">{errors.phone_number}</small>}
            </div>

            <div className="form-group">
              <label>Enfermedades/Alergias</label>
              <input
                type="text"
                value={studentData.illnesses}
                onChange={(e) => handleStudentChange('illnesses', e.target.value)}
                disabled={isSaving}
                placeholder="Ninguna, Alergias, etc."
              />
            </div>

            <div className="form-group">
              <label>Código MINED</label>
              <input
                type="text"
                value={studentData.code_MINED}
                onChange={(e) => handleStudentChange('code_MINED', e.target.value)}
                disabled={isSaving}
                className="readonly-field"
                readOnly
              />
              <small className="field-info">Se genera automáticamente con las iniciales y fecha de nacimiento</small>
            </div>

            <div className="form-group">
              <label>Estado</label>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={studentData.student_status}
                  onChange={(e) => handleStudentChange('student_status', e.target.checked)}
                  disabled={isSaving}
                />
                Activo
              </label>
            </div>

            <div className="form-group full-width">
              <label>Foto del Estudiante</label>
              <div className="file-upload">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  disabled={isSaving}
                />
                {studentData.photo && (
                  <span className="file-name">
                    {typeof studentData.photo === 'string' ? 'Foto actual' : studentData.photo.name}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Información de Usuario */}
        <section className="form-section">
          <h2>Información de Usuario</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Nombre de Usuario (Email)</label>
              <input
                type="email"
                value={studentData.user_name}
                onChange={(e) => handleStudentChange('user_name', e.target.value)}
                disabled={isSaving}
                placeholder="usuario@email.com"
                className={errors.user_name ? 'error' : ''}
              />
              {errors.user_name && <small className="error-text">{errors.user_name}</small>}
            </div>

            <div className="form-group">
              <label>Tipo de Usuario</label>
              <input
                type="text"
                value={studentData.user_type}
                disabled
                className="disabled-field"
              />
            </div>

            <div className="form-group">
              <label>Cambiar Contraseña</label>
              <input
                type="password"
                value={studentData.password}
                onChange={(e) => handleStudentChange('password', e.target.value)}
                disabled={isSaving}
                placeholder="Dejar en blanco para no cambiar"
                className={errors.password ? 'error' : ''}
              />
              {errors.password && <small className="error-text">{errors.password}</small>}
              {!errors.password && studentData.password && (
                <small className="success-text">✓ Contraseña segura</small>
              )}
            </div>
          </div>
        </section>

        {/* Información de Tutores */}
        <section className="form-section">
          <div className="section-header">
            <h2>Información de Tutores</h2>
            <button
              type="button"
              className="btn secondary small"
              onClick={addTutor}
              disabled={isSaving}
            >
              + Agregar Tutor
            </button>
          </div>

          {studentData.tutors.map((tutor, index) => (
            <div key={tutor.tutorid} className="tutor-card">
              <div className="tutor-header">
                <h3>Tutor {index + 1} - {tutor.relationship || 'Sin relación definida'}</h3>
                {studentData.tutors.length > 1 && (
                  <button
                    type="button"
                    className="btn ghost small remove-btn"
                    onClick={() => removeTutor(index)}
                    disabled={isSaving}
                  >
                    ✕ Eliminar
                  </button>
                )}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Primer Nombre</label>
                  <input
                    type="text"
                    value={tutor.tutor_first_name}
                    onChange={(e) => handleTutorChange(index, 'tutor_first_name', e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="form-group">
                  <label>Segundo Nombre</label>
                  <input
                    type="text"
                    value={tutor.tutor_middle_name}
                    onChange={(e) => handleTutorChange(index, 'tutor_middle_name', e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="form-group">
                  <label>Primer Apellido</label>
                  <input
                    type="text"
                    value={tutor.tutor_last_name}
                    onChange={(e) => handleTutorChange(index, 'tutor_last_name', e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="form-group">
                  <label>Segundo Apellido</label>
                  <input
                    type="text"
                    value={tutor.tutor_second_last_name}
                    onChange={(e) => handleTutorChange(index, 'tutor_second_last_name', e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="form-group">
                  <label>Profesión</label>
                  <input
                    type="text"
                    value={tutor.profession}
                    onChange={(e) => handleTutorChange(index, 'profession', e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="form-group">
                  <label>Cédula</label>
                  <input
                    type="text"
                    value={tutor.identification_card}
                    onChange={(e) => handleTutorChange(index, 'identification_card', e.target.value)}
                    disabled={isSaving}
                    placeholder="001-010190-0001A"
                    className={errors[`tutor_cedula_${index}`] ? 'error' : ''}
                  />
                  {errors[`tutor_cedula_${index}`] && (
                    <small className="error-text">{errors[`tutor_cedula_${index}`]}</small>
                  )}
                </div>

                <div className="form-group">
                  <label>Género</label>
                  <select
                    value={tutor.tutor_gender}
                    onChange={(e) => handleTutorChange(index, 'tutor_gender', e.target.value)}
                    disabled={isSaving}
                  >
                    <option value="M">Masculino</option>
                    <option value="F">Femenino</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Lugar de Trabajo</label>
                  <input
                    type="text"
                    value={tutor.work_place}
                    onChange={(e) => handleTutorChange(index, 'work_place', e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="form-group">
                  <label>Relación</label>
                  <input
                    type="text"
                    value={tutor.relationship}
                    onChange={(e) => handleTutorChange(index, 'relationship', e.target.value)}
                    disabled={isSaving}
                    placeholder="Padre, Madre, Tutor"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Dirección</label>
                  <input
                    type="text"
                    value={tutor.tutor_home_address}
                    onChange={(e) => handleTutorChange(index, 'tutor_home_address', e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={tutor.tutor_email}
                    onChange={(e) => handleTutorChange(index, 'tutor_email', e.target.value)}
                    disabled={isSaving}
                    className={errors[`tutor_email_${index}`] ? 'error' : ''}
                  />
                  {errors[`tutor_email_${index}`] && (
                    <small className="error-text">{errors[`tutor_email_${index}`]}</small>
                  )}
                </div>

                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="tel"
                    value={tutor.tutor_phone}
                    onChange={(e) => handleTutorChange(index, 'tutor_phone', e.target.value)}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Botones de acción */}
        <div className="form-actions">
          <button 
            type="button" 
            className="btn ghost" 
            onClick={handleCancel}
            disabled={isSaving}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="btn primary" 
            disabled={isSaving}
          >
            {isSaving ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default UpdateStudent