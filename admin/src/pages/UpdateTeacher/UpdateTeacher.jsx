import React, { useState, useEffect } from 'react'
import './UpdateTeacher.css'

const UpdateTeacher = ({ teacherId }) => {
  const [teacher, setTeacher] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)

  // Datos de ejemplo - en una app real esto vendría de una API
  const mockTeacherData = {
    teacher_id: 1,
    first_name: 'María',
    middle_name: 'José',
    last_name: 'García',
    second_last_name: 'López',
    gender: 'F',
    phone_number: '+50581234567',
    identification_card: '001-280000-1000A',
    major: 'Matemáticas',
    email_address: 'maria.garcia@escuela.edu',
    photo: '/photos/teacher1.jpg',
    teacher_status: true,
    user_id: 101,
    user_name: 'mgarcia',
    password: 'password123',
    user_type: 'teacher',
    assigned_classes: [
      {
        class_assignment_id: 1,
        level_classesid: 1,
        class_name: 'Matemáticas Avanzadas',
        class_description: 'Curso de matemáticas para nivel avanzado',
        grade: '10mo',
        level: 'Secundaria',
        monthly_payment: 150.00
      },
      {
        class_assignment_id: 2,
        level_classesid: 3,
        class_name: 'Geometría',
        class_description: 'Curso de geometría básica',
        grade: '9no',
        level: 'Secundaria',
        monthly_payment: 140.00
      }
    ]
  }

  useEffect(() => {
    // Simular carga de datos
    setTimeout(() => {
      setTeacher(mockTeacherData)
      setLoading(false)
    }, 1000)
  }, [teacherId])

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setTeacher(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSave = () => {
    // Aquí iría la lógica para guardar los cambios
    console.log('Guardando cambios:', teacher)
    setIsEditing(false)
    // En una app real: API call para actualizar el teacher
  }

  const handleCancel = () => {
    // Recargar datos originales
    setTeacher(mockTeacherData)
    setIsEditing(false)
  }

  if (loading) {
    return <div className="loading">Cargando información del maestro...</div>
  }

  if (!teacher) {
    return <div className="error">No se encontró el maestro</div>
  }

  return (
    <div className="update-teacher">
      <div className="teacher-header">
        <div className="teacher-photo-section">
          <img
            src={teacher.photo || '/default-teacher.jpg'}
            alt={`${teacher.first_name} ${teacher.last_name}`}
            className="teacher-photo"
          />
          {isEditing && (
            <button className="change-photo-btn">Cambiar foto</button>
          )}
        </div>

        <div className="teacher-basic-info">
          <h1>{teacher.first_name} {teacher.middle_name} {teacher.last_name} {teacher.second_last_name}</h1>
          <p className="teacher-id">ID: {teacher.teacher_id}</p>
          <p className={`status ${teacher.teacher_status ? 'active' : 'inactive'}`}>
            Estado: {teacher.teacher_status ? 'Activo' : 'Inactivo'}
          </p>
        </div>
      </div>

      <div className="teacher-content">
        {/* Información Personal */}
        <div className="info-section">
          <div className="section-header">
            <h2>Información Personal</h2>
            <button
              className="edit-btn"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Cancelar' : 'Editar'}
            </button>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Primer Nombre</label>
              <input
                type="text"
                name="first_name"
                value={teacher.first_name}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label>Segundo Nombre</label>
              <input
                type="text"
                name="middle_name"
                value={teacher.middle_name}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label>Primer Apellido</label>
              <input
                type="text"
                name="last_name"
                value={teacher.last_name}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label>Segundo Apellido</label>
              <input
                type="text"
                name="second_last_name"
                value={teacher.second_last_name}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label>Género</label>
              <select
                name="gender"
                value={teacher.gender}
                onChange={handleInputChange}
                disabled={!isEditing}
              >
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
            </div>

            <div className="form-group">
              <label>Fecha de Nacimiento</label>
              <input
                type="date"
                name="birth_date"
                // Agregar birth_date al estado si está disponible
                disabled={!isEditing}
              />
            </div>
          </div>
        </div>

        {/* Información de Contacto */}
        <div className="info-section">
          <h2>Información de Contacto</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Teléfono</label>
              <input
                type="tel"
                name="phone_number"
                value={teacher.phone_number}
                onChange={handleInputChange}
                disabled={!isEditing}
                pattern="^\+505[7852][0-9]{7}$"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email_address"
                value={teacher.email_address}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group full-width">
              <label>Dirección</label>
              <input
                type="text"
                name="home_address"
                // Agregar home_address al estado si está disponible
                disabled={!isEditing}
              />
            </div>
          </div>
        </div>

        {/* Información Profesional */}
        <div className="info-section">
          <h2>Información Profesional</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Número de Cédula</label>
              <input
                type="text"
                name="identification_card"
                value={teacher.identification_card}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label>Especialidad</label>
              <input
                type="text"
                name="major"
                value={teacher.major}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label>Estado</label>
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  name="teacher_status"
                  checked={teacher.teacher_status}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
                <span>Activo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Información de Usuario */}
        <div className="info-section">
          <h2>Información de Usuario</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Nombre de Usuario</label>
              <input
                type="text"
                value={teacher.user_name || 'No asignado'}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input
                type="password"
                value={teacher.password || 'No asignado'}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label>Tipo de Usuario</label>
              <input
                type="text"
                value={teacher.user_type || 'No asignado'}
                disabled
              />
            </div>
          </div>
        </div>

        {/* Clases Asignadas */}
        <div className="info-section">
          <h2>Clases Asignadas</h2>
          {teacher.assigned_classes && teacher.assigned_classes.length > 0 ? (
            <div className="classes-list">
              {teacher.assigned_classes.map((classItem) => (
                <div key={classItem.class_assignment_id} className="class-card">
                  <h3>{classItem.class_name}</h3>
                  <p>{classItem.class_description}</p>
                  <div className="class-details">
                    <span>Grado: {classItem.grade}</span>
                    <span>Nivel: {classItem.level}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No hay clases asignadas</p>
          )}
        </div>

        {/* Botones de acción */}
        {isEditing && (
          <div className="action-buttons">
            <button className="save-btn" onClick={handleSave}>
              Guardar Cambios
            </button>
            <button className="cancel-btn" onClick={handleCancel}>
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default UpdateTeacher