import React, { useState, useEffect, useContext, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './UpdateTeacher.css'
import { SchoolContext } from '../../context/SchoolContext'

const UpdateTeacher = () => {
  const { teacherId } = useParams()
  const navigate = useNavigate()
  const { 
    fetchTeacherCompleteInfo, 
    teacherCompleteInfo,
    updateTeacherById,
    updateUserById
  } = useContext(SchoolContext)
  
  const [teacher, setTeacher] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  
  const photoInputRef = useRef(null)

  // Load teacher complete info on mount / when teacherId changes
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        await fetchTeacherCompleteInfo(teacherId)
      } catch (err) {
        console.error('Error fetching teacher complete info:', err)
        setMessage({ type: 'error', text: 'Error cargando información del maestro' })
      } finally {
        setLoading(false)
      }
    }

    if (teacherId) load()
  }, [teacherId, fetchTeacherCompleteInfo])

  // When context value updates, map it to local state
  useEffect(() => {
    if (!teacherCompleteInfo) return

    const data = teacherCompleteInfo
    const t = data.teacher || {}
    const u = data.user || {}
    const classes = Array.isArray(data.assigned_classes) ? data.assigned_classes.map(c => ({
      class_assignment_id: c.teacher_classesid,
      level_classesid: c.level_classesid,
      class_name: c.class_name,
      class_description: c.class_description,
      grade: c.school_level?.grade || '',
      level: c.school_level?.level || '',
      monthly_payment: c.school_level?.monthly_payment || null
    })) : []

    setTeacher({
      teacher_id: t.teacherid,
      first_name: t.first_name || '',
      middle_name: t.middle_name || '',
      last_name: t.last_name || '',
      second_last_name: t.second_last_name || '',
      gender: t.gender || 'M',
      phone_number: t.phone_number || '',
      identification_card: t.identification_card || '',
      major: t.major || '',
      email_address: t.email_address || '',
      photo: t.photo || null,
      teacher_status: typeof t.status !== 'undefined' ? t.status : true,
      user_id: u.userid || null,
      user_name: u.user_name || '',
      user_type: u.user_type || '',
      assigned_classes: classes,
      // Campo para nueva contraseña (solo se envía si se modifica)
      new_password: ''
    })
  }, [teacherCompleteInfo])

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setTeacher(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Crear URL temporal para previsualización
      const previewUrl = URL.createObjectURL(file)
      setTeacher(prev => ({
        ...prev,
        photo: previewUrl,
        photoFile: file // Guardar el archivo para enviarlo
      }))
    }
  }

  const triggerPhotoInput = () => {
    photoInputRef.current.click()
  }

const handleSave = async () => {
  if (!teacher) return

  setSaving(true)
  setMessage({ type: '', text: '' })

  try {
    // 1. Validaciones
    const errors = []
    
    if (!teacher.first_name?.trim()) errors.push('Primer nombre es requerido')
    if (!teacher.last_name?.trim()) errors.push('Primer apellido es requerido')
    if (!teacher.email_address?.trim()) errors.push('Email es requerido')
    if (!teacher.phone_number?.trim()) errors.push('Teléfono es requerido')
    
    if (errors.length > 0) {
      throw new Error(errors.join(', '))
    }

    // 2. Preparar datos del teacher
    const teacherPayload = {
      first_name: teacher.first_name.trim(),
      middle_name: teacher.middle_name?.trim() || '',
      last_name: teacher.last_name.trim(),
      second_last_name: teacher.second_last_name?.trim() || '',
      gender: teacher.gender,
      phone_number: teacher.phone_number.trim(),
      identification_card: teacher.identification_card?.trim() || '',
      major: teacher.major?.trim() || '',
      email_address: teacher.email_address.trim(),
      status: teacher.teacher_status
    }

    // 3. Preparar datos del usuario (si existe)
    let userUpdatePromise = Promise.resolve(null)
    if (teacher.user_id) {
      const userUpdates = {
        user_name: teacher.user_name?.trim() || '',
        user_type: teacher.user_type || 'teacher'
      }

      // Validar nombre de usuario si se está actualizando
      if (userUpdates.user_name === '') {
        throw new Error('El nombre de usuario es requerido')
      }

      // Solo incluir password si se proporcionó uno nuevo
      if (teacher.new_password && teacher.new_password.trim() !== '') {
        if (teacher.new_password.trim().length < 6) {
          throw new Error('La contraseña debe tener al menos 6 caracteres')
        }
        userUpdates.password = teacher.new_password.trim()
      }

      // Crear la promesa de actualización del usuario
      userUpdatePromise = updateUserById(teacher.user_id, userUpdates)
    }

    // 4. Ejecutar actualizaciones en paralelo (o secuencial si prefieres)
    const teacherFile = teacher.photoFile || null
    const [teacherResponse, userResponse] = await Promise.all([
      updateTeacherById(teacher.teacher_id, teacherPayload, teacherFile),
      userUpdatePromise
    ])

    // 5. Verificar resultados
    console.log('Teacher actualizado:', teacherResponse)
    if (teacher.user_id) {
      console.log('Usuario actualizado:', userResponse)
    }

    // 6. Recargar datos actualizados
    await fetchTeacherCompleteInfo(teacherId)

    setMessage({ 
      type: 'success', 
      text: teacher.user_id 
        ? 'Maestro y usuario actualizados exitosamente' 
        : 'Maestro actualizado exitosamente (sin cuenta de usuario)'
    })
    
    // Salir del modo edición después de 2 segundos
    setTimeout(() => {
      setIsEditing(false)
      setMessage({ type: '', text: '' })
    }, 2000)

  } catch (error) {
    console.error('Error actualizando maestro:', error)
    setMessage({ 
      type: 'error', 
      text: error.message || error.response?.data?.message || 'Error al actualizar el maestro' 
    })
  } finally {
    setSaving(false)
  }
}

  const handleCancel = () => {
    // Recargar datos originales desde el servidor
    if (teacherId) {
      fetchTeacherCompleteInfo(teacherId)
    }
    setIsEditing(false)
    setMessage({ type: '', text: '' })
  }

  if (loading) {
    return <div className="loading">Cargando información del maestro...</div>
  }

  if (!teacher) {
    return <div className="error">No se encontró el maestro</div>
  }

  return (
    <div className="update-teacher">
      {/* Mensaje de estado */}
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="teacher-header">
        <div className="teacher-photo-section">
          <img
            src={teacher.photo || '/default-teacher.jpg'}
            alt={`${teacher.first_name} ${teacher.last_name}`}
            className="teacher-photo"
          />
          {isEditing && (
            <>
              <button 
                className="change-photo-btn" 
                onClick={triggerPhotoInput}
              >
                Cambiar foto
              </button>
              <input
                type="file"
                ref={photoInputRef}
                onChange={handlePhotoChange}
                accept="image/*"
                style={{ display: 'none' }}
              />
            </>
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
              disabled={saving}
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
                disabled={!isEditing || saving}
              />
            </div>

            <div className="form-group">
              <label>Segundo Nombre</label>
              <input
                type="text"
                name="middle_name"
                value={teacher.middle_name}
                onChange={handleInputChange}
                disabled={!isEditing || saving}
              />
            </div>

            <div className="form-group">
              <label>Primer Apellido</label>
              <input
                type="text"
                name="last_name"
                value={teacher.last_name}
                onChange={handleInputChange}
                disabled={!isEditing || saving}
              />
            </div>

            <div className="form-group">
              <label>Segundo Apellido</label>
              <input
                type="text"
                name="second_last_name"
                value={teacher.second_last_name}
                onChange={handleInputChange}
                disabled={!isEditing || saving}
              />
            </div>

            <div className="form-group">
              <label>Género</label>
              <select
                name="gender"
                value={teacher.gender}
                onChange={handleInputChange}
                disabled={!isEditing || saving}
              >
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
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
                disabled={!isEditing || saving}
                pattern="^\+505[7852][0-9]{7}$"
                placeholder="+505XXXXXXXX"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email_address"
                value={teacher.email_address}
                onChange={handleInputChange}
                disabled={!isEditing || saving}
                placeholder="ejemplo@colegio.edu"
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
                disabled={!isEditing || saving}
              />
            </div>

            <div className="form-group">
              <label>Especialidad</label>
              <input
                type="text"
                name="major"
                value={teacher.major}
                onChange={handleInputChange}
                disabled={!isEditing || saving}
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
                  disabled={!isEditing || saving}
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
                name="user_name"
                value={teacher.user_name || ''}
                onChange={handleInputChange}
                disabled={!isEditing || saving}
              />
            </div>
            
            <div className="form-group">
              <label>Nueva Contraseña</label>
              <input
                type="password"
                name="new_password"
                value={teacher.new_password || ''}
                onChange={handleInputChange}
                disabled={!isEditing || saving}
                placeholder="Dejar vacío para no cambiar"
              />
              <small className="password-hint">
                Solo llenar si desea cambiar la contraseña
              </small>
            </div>
            
            <div className="form-group">
              <label>Tipo de Usuario</label>
              <select
                name="user_type"
                value={teacher.user_type || ''}
                onChange={handleInputChange}
                disabled={!isEditing || saving}
              >
                <option value="">Seleccionar tipo</option>
                <option value="admin">Administrador</option>
                <option value="teacher">Maestro</option>
                <option value="tutor">Tutor</option>
              </select>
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
            <button 
              className="save-btn" 
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
            <button 
              className="cancel-btn" 
              onClick={handleCancel}
              disabled={saving}
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default UpdateTeacher