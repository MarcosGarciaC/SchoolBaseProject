import React, { useState, useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './AddTeacher.css'
import { SchoolContext } from '../../context/SchoolContext'

const AddTeacher = () => {
  const {
    addNewTeacherWithAssignments,
    schooLevels,
    fetchSchoolLevels,
    fetchTeachers, // para refrescar lista general
    fetchTeachersWithClasses // importante: refrescar la lista con clases asignadas
  } = useContext(SchoolContext)

  const navigate = useNavigate()

  // Estados del formulario
  const [teacher, setTeacher] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    second_last_name: '',
    gender: 'M',
    phone_number: '',
    identification_card: '',
    major: '',
    email_address: '',
    status: true
  })

  const [file, setFile] = useState(null)
  const [selectedSchoolLevelId, setSelectedSchoolLevelId] = useState('') // solo un nivel guía
  const [selectedClassIds, setSelectedClassIds] = useState([]) // múltiples clases
  const [isLoading, setIsLoading] = useState(false)

  // Cargar niveles escolares al montar
  useEffect(() => {
    if (schooLevels.length === 0) {
      fetchSchoolLevels()
    }
  }, [fetchSchoolLevels, schooLevels.length])

  // Obtener clases disponibles por nivel seleccionado
  const availableClasses = selectedSchoolLevelId
    ? schooLevels
        // asumimos que schooLevels trae level_classes
        .find(level => level.school_levelid === Number(selectedSchoolLevelId))
        ?.level_classes || []
    : []

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
  }

  const toggleClassSelection = (classId) => {
    setSelectedClassIds(prev =>
      prev.includes(classId)
        ? prev.filter(id => id !== classId)
        : [...prev, classId]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isLoading) return

    // Validaciones básicas
    if (!teacher.first_name || !teacher.last_name || !teacher.email_address) {
      alert('Por favor completa los campos obligatorios: nombres, apellidos y correo.')
      return
    }

    setIsLoading(true)

    try {
      const teacherData = {
        first_name: teacher.first_name.trim(),
        middle_name: teacher.middle_name.trim(),
        last_name: teacher.last_name.trim(),
        second_last_name: teacher.second_last_name.trim(),
        gender: teacher.gender,
        phone_number: teacher.phone_number.trim(),
        identification_card: teacher.identification_card.trim(),
        major: teacher.major.trim(),
        email_address: teacher.email_address.trim().toLowerCase(),
        status: teacher.status
      }

      await addNewTeacherWithAssignments({
        teacher: teacherData,
        file,
        schoolLevelId: selectedSchoolLevelId ? Number(selectedSchoolLevelId) : null,
        levelClassIds: selectedClassIds
      })

      // Refrescar listas
      await Promise.all([
        fetchTeachers(),
        fetchTeachersWithClasses?.() // opcional si existe
      ])

      alert('Maestro agregado exitosamente con sus asignaciones')
      navigate('/teachers')
    } catch (error) {
      console.error('Error al agregar maestro:', error)
      alert(
        error.response?.data?.message ||
        error.message ||
        'Error al registrar el maestro'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    navigate('/teachers')
  }

  return (
    <div className="add-teacher-page">
      <header className="add-teacher-header">
        <h1>Registrar Nuevo Maestro</h1>
        <div className="header-actions">
          <button type="button" className="btn ghost" onClick={handleCancel}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? 'Guardando...' : 'Guardar Maestro'}
          </button>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="add-teacher-grid">
        {/* === Información Personal === */}
        <section className="card">
          <h2>Información Personal</h2>
          <div className="row two-cols">
            <label>
              <span>Primer Nombre *</span>
              <input
                value={teacher.first_name}
                onChange={e => setTeacher({ ...teacher, first_name: e.target.value })}
                required
                disabled={isLoading}
              />
            </label>
            <label>
              <span>Segundo Nombre</span>
              <input
                value={teacher.middle_name}
                onChange={e => setTeacher({ ...teacher, middle_name: e.target.value })}
                disabled={isLoading}
              />
            </label>
          </div>

          <div className="row two-cols">
            <label>
              <span>Primer Apellido *</span>
              <input
                value={teacher.last_name}
                onChange={e => setTeacher({ ...teacher, last_name: e.target.value })}
                required
                disabled={isLoading}
              />
            </label>
            <label>
              <span>Segundo Apellido</span>
              <input
                value={teacher.second_last_name}
                onChange={e => setTeacher({ ...teacher, second_last_name: e.target.value })}
                disabled={isLoading}
              />
            </label>
          </div>

          <div className="row two-cols">
            <label>
              <span>Género</span>
              <select
                value={teacher.gender}
                onChange={e => setTeacher({ ...teacher, gender: e.target.value })}
                disabled={isLoading}
              >
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
            </label>
            <label>
              <span>Estado</span>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={teacher.status}
                  onChange={e => setTeacher({ ...teacher, status: e.target.checked })}
                />
                Activo
              </label>
            </label>
          </div>

          <label>
            <span>Foto del Maestro</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={isLoading}
            />
          </label>
        </section>

        {/* === Contacto y Profesión === */}
        <section className="card">
          <h2>Contacto y Profesión</h2>
          <div className="row two-cols">
            <label>
              <span>Teléfono</span>
              <input
                value={teacher.phone_number}
                onChange={e => setTeacher({ ...teacher, phone_number: e.target.value })}
                placeholder="+50581234567"
                disabled={isLoading}
              />
            </label>
            <label>
              <span>Email *</span>
              <input
                type="email"
                value={teacher.email_address}
                onChange={e => setTeacher({ ...teacher, email_address: e.target.value })}
                required
                disabled={isLoading}
              />
            </label>
          </div>

          <label>
            <span>Cédula de Identidad</span>
            <input
              value={teacher.identification_card}
              onChange={e => setTeacher({ ...teacher, identification_card: e.target.value })}
              placeholder="001-010190-0001A"
              disabled={isLoading}
            />
          </label>

          <label>
            <span>Especialidad / Título</span>
            <input
              value={teacher.major}
              onChange={e => setTeacher({ ...teacher, major: e.target.value })}
              placeholder="Lic. en Matemáticas, Educación Primaria, etc."
              disabled={isLoading}
            />
          </label>
        </section>

        {/* === Asignación de Nivel y Clases === */}
        <section className="card">
          <h2>Asignación Académica</h2>

          <label>
            <span>Nivel Escolar como Guía (Homeroom Teacher)</span>
            <select
              value={selectedSchoolLevelId}
              onChange={e => {
                setSelectedSchoolLevelId(e.target.value)
                setSelectedClassIds([]) // limpiar clases al cambiar nivel
              }}
              disabled={isLoading}
            >
              <option value="">Seleccionar nivel (opcional)</option>
              {schooLevels.map(level => (
                <option key={level.school_levelid} value={level.school_levelid}>
                  {level.grade} {level.level}
                </option>
              ))}
            </select>
          </label>

          {selectedSchoolLevelId && (
            <div className="classes-selection">
              <h3>Clases que impartirá (selecciona todas las que apliquen)</h3>
              <div className="checkbox-grid">
                {availableClasses.length === 0 ? (
                  <p>No hay clases definidas para este nivel.</p>
                ) : (
                  availableClasses.map(cls => (
                    <label key={cls.level_classesid} className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={selectedClassIds.includes(cls.level_classesid)}
                        onChange={() => toggleClassSelection(cls.level_classesid)}
                        disabled={isLoading}
                      />
                      <span>{cls.class_name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          )}
        </section>
      </form>
    </div>
  )
}

export default AddTeacher