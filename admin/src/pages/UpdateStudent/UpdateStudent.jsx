import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './UpdateStudent.css'

const UpdateStudent = () => {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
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

  // Cargar datos del estudiante
  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setIsLoading(true)
        // Aquí iría tu llamada a la API
        // const response = await fetch(`/api/students/${studentId}`)
        // const data = await response.json()
        
        // Datos de ejemplo (simulando respuesta de la API)
        const mockData = {
          studentid: 23,
          first_name: 'Juan Carlos',
          middle_name: 'Antonio',
          last_name: 'García',
          second_last_name: 'López',
          gender: 'M',
          birth_date: '2015-03-15',
          home_address: 'Calle Principal #123, Colonia Centro, San Salvador',
          illnesses: 'Alergia estacional',
          phone_number: '+50575551234',
          photo: null,
          student_status: true,
          code_MINED: 'JAGL-150315-0731197',
          userid: 45,
          user_name: 'juan.garcia2024@email.com',
          user_type: 'student',
          password: '********',
          tutors: [
            {
              tutorid: 1,
              tutor_first_name: 'Roberto',
              tutor_middle_name: 'Carlos',
              tutor_last_name: 'García',
              tutor_second_last_name: 'Hernández',
              profession: 'Ingeniero Civil',
              identification_card: '0614-198075-102-5',
              tutor_gender: 'M',
              work_place: 'Ministerio de Obras Públicas',
              relationship: 'Padre',
              tutor_home_address: 'Calle Principal #123, Colonia Centro, San Salvador',
              tutor_email: 'roberto.garcia@email.com',
              tutor_phone: '+50575551235'
            },
            {
              tutorid: 2,
              tutor_first_name: 'María Elena',
              tutor_middle_name: 'Isabel',
              tutor_last_name: 'López',
              tutor_second_last_name: 'de García',
              profession: 'Doctora',
              identification_card: '0512-198280-103-2',
              tutor_gender: 'F',
              work_place: 'Hospital Nacional',
              relationship: 'Madre',
              tutor_home_address: 'Calle Principal #123, Colonia Centro, San Salvador',
              tutor_email: 'maria.lopez@email.com',
              tutor_phone: '+50575551236'
            }
          ]
        }
        
        setStudentData(mockData)
      } catch (error) {
        console.error('Error cargando datos del estudiante:', error)
        alert('Error al cargar los datos del estudiante')
      } finally {
        setIsLoading(false)
      }
    }

    fetchStudentData()
  }, [studentId])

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

  // Enviar datos actualizados
  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    
    try {
      // Aquí iría tu llamada a la API para actualizar
      // await fetch(`/api/students/${studentId}`, {
      //   method: 'PUT',
      //   body: JSON.stringify(studentData),
      //   headers: { 'Content-Type': 'application/json' }
      // })
      
      console.log('Datos a actualizar:', studentData)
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
              />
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
              />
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
              <label>Fecha de Nacimiento</label>
              <input
                type="date"
                value={studentData.birth_date}
                onChange={(e) => handleStudentChange('birth_date', e.target.value)}
                disabled={isSaving}
              />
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
              />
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
              />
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
              />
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
              />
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
                  />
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
                  />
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