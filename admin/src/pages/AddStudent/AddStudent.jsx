import React, { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import './AddStudent.css'
import { SchoolContext } from '../../context/SchoolContext'

const AddStudent = () => {
  const { addNewStudentComplete } = useContext(SchoolContext)

  // Datos de prueba pre-cargados
  const mockStudentData = {
    student: {
      first_name: 'Juan Carlos',
      middle_name: 'Antonio',
      last_name: 'García',
      second_last_name: 'López',
      gender: 'M',
      birth_date: '2015-03-15',
      home_address: 'Calle Principal #123, Colonia Centro, San Salvador',
      illnesses: 'Alergia estacional',
      phone_number: '2222-3333',
      code_MINED: 'MINED2024001'
    },
    tutors: [
      {
        id: 1,
        first_name: 'Roberto',
        middle_name: 'Carlos',
        last_name: 'García',
        second_last_name: 'Hernández',
        profession: 'Ingeniero Civil',
        identification_card: '0614-198075-102-5',
        gender: 'M',
        work_place: 'Ministerio de Obras Públicas',
        relationship: 'Padre',
        home_address: 'Calle Principal #123, Colonia Centro, San Salvador',
        email_address: 'roberto.garcia@email.com',
        phone_number: '7777-8888'
      },
      {
        id: 2,
        first_name: 'María Elena',
        middle_name: 'Isabel',
        last_name: 'López',
        second_last_name: 'de García',
        profession: 'Doctora',
        identification_card: '0512-198280-103-2',
        gender: 'F',
        work_place: 'Hospital Nacional',
        relationship: 'Madre',
        home_address: 'Calle Principal #123, Colonia Centro, San Salvador',
        email_address: 'maria.lopez@email.com',
        phone_number: '6666-5555'
      }
    ],
    academicData: {
      grade_of_entry: 'Tercer Grado',
      school_of_origin: 'Escuela República de Chile',
      reason_of_admision: 'Cambio de residencia',
      general_observs: 'Estudiante con buen rendimiento en matemáticas'
    },
    tuitionData: {
      tuitionid: 1,
      discountid: null,
      school_levelid: '1',
      tuition_date: '2024-01-15',
      scholarship: false
    },
    user: {
      user_name: 'juan.garcia2024',
      password: 'password123'
    }
  }

  // Estados inicializados con datos de prueba
  const [student, setStudent] = useState(mockStudentData.student)
  const [file, setFile] = useState(null)
  const [tutors, setTutors] = useState(mockStudentData.tutors)
  const [academicData, setAcademicData] = useState(mockStudentData.academicData)
  const [tuitionData, setTuitionData] = useState(mockStudentData.tuitionData)
  const [user, setUser] = useState(mockStudentData.user)
  const [isLoading, setIsLoading] = useState(false)

  // Estados adicionales para UI
  const [selectedTutorIndex, setSelectedTutorIndex] = useState(0)

  // Función para cargar datos de prueba
  const loadMockData = () => {
    setStudent(mockStudentData.student)
    setTutors(mockStudentData.tutors)
    setAcademicData(mockStudentData.academicData)
    setTuitionData(mockStudentData.tuitionData)
    setUser(mockStudentData.user)
    setFile(null)
    alert('Datos de prueba cargados')
  }

  // Función para limpiar el formulario
  const resetForm = () => {
    setStudent({
      first_name: '',
      middle_name: '',
      last_name: '',
      second_last_name: '',
      gender: 'M',
      birth_date: '',
      home_address: '',
      illnesses: 'N/A',
      phone_number: '',
      code_MINED: ''
    })
    setTutors([
      {
        id: 1,
        first_name: '',
        middle_name: '',
        last_name: '',
        second_last_name: '',
        profession: '',
        identification_card: '',
        gender: 'M',
        work_place: '',
        relationship: 'Padre',
        home_address: '',
        email_address: '',
        phone_number: ''
      },
      {
        id: 2,
        first_name: '',
        middle_name: '',
        last_name: '',
        second_last_name: '',
        profession: '',
        identification_card: '',
        gender: 'F',
        work_place: '',
        relationship: 'Madre',
        home_address: '',
        email_address: '',
        phone_number: ''
      }
    ])
    setAcademicData({
      grade_of_entry: '',
      school_of_origin: '',
      reason_of_admision: '',
      general_observs: 'N/A'
    })
    setTuitionData({
      tuitionid: 1,
      discountid: null,
      school_levelid: '',
      tuition_date: '2025-11-27',
      scholarship: false
    })
    setUser({
      user_name: '',
      password: ''
    })
    setFile(null)
    alert('Formulario limpiado')
  }

  const addTutor = () => {
    const newTutor = {
      id: Date.now(),
      first_name: '',
      middle_name: '',
      last_name: '',
      second_last_name: '',
      profession: '',
      identification_card: '',
      gender: 'M',
      work_place: '',
      relationship: 'Otro',
      home_address: '',
      email_address: '',
      phone_number: ''
    }
    setTutors([...tutors, newTutor])
  }

  const removeTutor = (id) => {
    if (tutors.length > 2) {
      setTutors(tutors.filter(tutor => tutor.id !== id))
    }
  }

  const updateTutor = (id, field, value) => {
    setTutors(tutors.map(tutor =>
      tutor.id === id ? { ...tutor, [field]: value } : tutor
    ))
  }

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
  }
  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Preparar datos limpios para el backend
      const studentData = {
        student: {
          first_name: student.first_name?.trim() || '',
          middle_name: student.middle_name?.trim() || '',
          last_name: student.last_name?.trim() || '',
          second_last_name: student.second_last_name?.trim() || '',
          gender: student.gender,
          birth_date: student.birth_date || null,
          home_address: student.home_address?.trim() || '',
          illnesses: student.illnesses?.trim() || 'N/A',
          phone_number: student.phone_number?.trim() || '',
          code_MINED: student.code_MINED?.trim() || ''
        },
        tutors: tutors.map(tutor => ({
          first_name: tutor.first_name?.trim() || '',
          middle_name: tutor.middle_name?.trim() || '',
          last_name: tutor.last_name?.trim() || '',
          second_last_name: tutor.second_last_name?.trim() || '',
          profession: tutor.profession?.trim() || '',
          identification_card: tutor.identification_card?.trim() || '',
          gender: tutor.gender,
          work_place: tutor.work_place?.trim() || '',
          relationship: tutor.relationship?.trim() || '',
          home_address: tutor.home_address?.trim() || '',
          email_address: tutor.email_address?.trim() || '',
          phone_number: tutor.phone_number?.trim() || ''
        })),
        academicData: {
          grade_of_entry: academicData.grade_of_entry?.trim() || '',
          school_of_origin: academicData.school_of_origin?.trim() || '',
          reason_of_admision: academicData.reason_of_admision?.trim() || '',
          general_observs: academicData.general_observs?.trim() || 'N/A'
        },
        tuitionData: {
          tuitionid: Number(tuitionData.tuitionid) || 1,
          discountid: tuitionData.discountid ? Number(tuitionData.discountid) : null,
          school_levelid: Number(tuitionData.school_levelid) || '',
          tuition_date: tuitionData.tuition_date || new Date().toISOString().split('T')[0],
          scholarship: Boolean(tuitionData.scholarship)
        },
        user: user.user_name?.trim() && user.password ? {
          user_name: user.user_name.trim(),
          password: user.password
        } : null,
        file: file
      }

      console.log('📤 DATOS LIMPIOS A ENVIAR:', studentData)

      const result = await addNewStudentComplete(studentData)

      alert('✅ Estudiante agregado exitosamente')
      console.log('📨 Respuesta del servidor:', result)

    } catch (error) {
      console.error('💥 ERROR COMPLETO:', error)

      if (error.response?.data) {
        console.error('📊 Datos de respuesta del error:', error.response.data)
        alert(`Error ${error.response.status}: ${JSON.stringify(error.response.data)}`)
      } else {
        alert('Error al agregar estudiante: ' + (error.message || 'Error desconocido'))
      }
    } finally {
      setIsLoading(false)
    }
  }

  const navigate = useNavigate();

  const handleCancelClick = () => {
    // Redirige a la página de selección de clase
    navigate('/students');
  }

  return (
    <div className="add-student-page">
      <header className="add-student-header">
        <h1>Matricular Estudiante</h1>
        <div className="header-actions">
          <button type="button" className="btn ghost" onClick={handleCancelClick}>Cancelar</button>
          <button type="button" className="btn ghost" onClick={resetForm}>Reset</button>
          <button type="button" className="btn secondary" onClick={loadMockData}>Cargar Datos de ejemplo</button>
          <button
            type="button"
            className="btn primary"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? 'Enviando...' : 'Guardar'}
          </button>
        </div>
      </header>
      <main className="add-student-grid">
        <section className="left-col">
          <div className="card basic-info">
            <h2>Información Básica</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row two-cols">
              <label>
                <span>Primer Nombre</span>
                <input
                  placeholder="Primer Nombre"
                  value={student.first_name}
                  onChange={(e) => setStudent({ ...student, first_name: e.target.value })}
                  disabled={isLoading}
                />
              </label>
              <label>
                <span>Segundo Nombre</span>
                <input
                  placeholder="Segundo Nombre"
                  value={student.middle_name}
                  onChange={(e) => setStudent({ ...student, middle_name: e.target.value })}
                  disabled={isLoading}
                />
              </label>
            </div>
            <div className="row two-cols">
              <label>
                <span>Primer Apellido</span>
                <input
                  placeholder="Primer Apellido"
                  value={student.last_name}
                  onChange={(e) => setStudent({ ...student, last_name: e.target.value })}
                  disabled={isLoading}
                />
              </label>
              <label>
                <span>Segundo Apellido</span>
                <input
                  placeholder="Segundo Apellido"
                  value={student.second_last_name}
                  onChange={(e) => setStudent({ ...student, second_last_name: e.target.value })}
                  disabled={isLoading}
                />
              </label>
            </div>
            <div className='inset-side'>
              <div className="inset-left__side">
                <div className="row two-cols">
                  <label className="field-inline">
                    <span>Género</span>
                    <div className="radios">
                      <label className='gender-input' >
                        <input
                          type="radio"
                          name="gender"
                          checked={student.gender === 'M'}
                          onChange={() => setStudent({ ...student, gender: 'M' })}
                          disabled={isLoading}
                        /> Masculino
                      </label>
                      <label className='gender-input' >
                        <input
                          type="radio"
                          name="gender"
                          checked={student.gender === 'F'}
                          onChange={() => setStudent({ ...student, gender: 'F' })}
                          disabled={isLoading}
                        /> Femenino
                      </label>
                    </div>
                  </label>
                </div>
                <div className="date-field row">
                  <label>
                    <span>Fecha Nac.</span>
                    <input
                      type="date"
                      value={student.birth_date}
                      onChange={(e) => setStudent({ ...student, birth_date: e.target.value })}
                      disabled={isLoading}
                    />
                  </label>
                </div>
                <div className="row two-cols">
                  <label>
                    <span>Nivel Escolar</span>
                    <select
                      className='selection-classes'
                      value={tuitionData.school_levelid}
                      onChange={(e) => setTuitionData({ ...tuitionData, school_levelid: e.target.value })}
                      disabled={isLoading}
                    >
                      <option value="">Seleccione</option>
                      <option value="1">Primero</option>
                      <option value="2">Segundo</option>
                      <option value="3">Tercero</option>
                      <option value="4">Cuarto</option>
                      <option value="5">Quinto</option>
                      <option value="6">Sexto</option>
                    </select>
                  </label>
                  <label>
                    <span>Clase</span>
                    <select className='selection-classes' disabled={isLoading}>
                      <option>Seleccione</option>
                      <option>A</option>
                      <option>B</option>
                      <option>C</option>
                    </select>
                  </label>
                </div>
                <div className="row">
                  <label>
                    <span>Enfermedades</span>
                    <input
                      placeholder="Enfermedades (opcional)"
                      value={student.illnesses}
                      onChange={(e) => setStudent({ ...student, illnesses: e.target.value })}
                      disabled={isLoading}
                    />
                  </label>
                </div>
              </div>
              <div className="inset-right__side">
                <div className="row">
                  <div className="file-drop">
                    <div className="file-icon">📎</div>
                    <p>Arrastra el archivo acá</p>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*"
                      disabled={isLoading}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card academic-data">
            <h2>Datos Académicos</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row two-cols">
              <label>
                <span>Grado de Ingreso</span>
                <input
                  placeholder="Grado de Ingreso"
                  value={academicData.grade_of_entry}
                  onChange={(e) => setAcademicData({ ...academicData, grade_of_entry: e.target.value })}
                  disabled={isLoading}
                />
              </label>
              <label>
                <span>Escuela de Origen</span>
                <input
                  placeholder="Escuela de Origen"
                  value={academicData.school_of_origin}
                  onChange={(e) => setAcademicData({ ...academicData, school_of_origin: e.target.value })}
                  disabled={isLoading}
                />
              </label>
            </div>
            <div className="row">
              <label>
                <span>Razón de Admisión</span>
                <input
                  placeholder="Razón de Admisión"
                  value={academicData.reason_of_admision}
                  onChange={(e) => setAcademicData({ ...academicData, reason_of_admision: e.target.value })}
                  disabled={isLoading}
                />
              </label>
            </div>
            <div className="row">
              <label>
                <span>Observaciones Generales</span>
                <input
                  placeholder="Observaciones (opcional)"
                  value={academicData.general_observs}
                  onChange={(e) => setAcademicData({ ...academicData, general_observs: e.target.value })}
                  disabled={isLoading}
                />
              </label>
            </div>
          </div>



          <div className="card tuition-data">
            <h2>Datos de Matrícula</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row">
              <label>
                <span>ID de Tarifa</span>
                <input
                  type="number"
                  placeholder="Tuition ID (preexistente)"
                  value={tuitionData.tuitionid}
                  onChange={(e) => setTuitionData({ ...tuitionData, tuitionid: Number(e.target.value) })}
                  disabled={isLoading}
                />
              </label>
            </div>
            <div className="row">
              <label>
                <span>ID de Descuento (opcional)</span>
                <input
                  type="number"
                  placeholder="Discount ID"
                  value={tuitionData.discountid || ''}
                  onChange={(e) => setTuitionData({ ...tuitionData, discountid: e.target.value ? Number(e.target.value) : null })}
                  disabled={isLoading}
                />
              </label>
            </div>
            <div className="row">
              <label>
                <span>Fecha de Matrícula</span>
                <input
                  type="date"
                  value={tuitionData.tuition_date}
                  onChange={(e) => setTuitionData({ ...tuitionData, tuition_date: e.target.value })}
                  disabled={isLoading}
                />
              </label>
            </div>
            <div className="row">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={tuitionData.scholarship}
                  onChange={(e) => setTuitionData({ ...tuitionData, scholarship: e.target.checked })}
                  disabled={isLoading}
                /> Beca
              </label>
            </div>
          </div>
        </section>

        <aside className="right-col">
          <div className="card tutors">
            <div className="tutors-header">
              <h2>Detalles de Tutores</h2>
              <button
                type="button"
                className="btn primary small"
                onClick={addTutor}
                disabled={isLoading}
              >
                + Agregar Otros
              </button>
            </div>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />

            <div className="tutor-type-selector">
              <label>
                <span>Seleccionar Tutor</span>
                <select
                  value={selectedTutorIndex}
                  onChange={(e) => setSelectedTutorIndex(Number(e.target.value))}
                  className="tutor-type-select"
                  disabled={isLoading}
                >
                  {tutors.map((tutor, index) => (
                    <option key={tutor.id} value={index}>
                      {tutor.relationship}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {tutors.map((tutor, index) => (
              <div
                key={tutor.id}
                className="tutor-section"
                style={{ display: index === selectedTutorIndex ? 'block' : 'none' }}
              >
                <div className="tutor-header">
                  <h3>{tutor.relationship}</h3>
                  {tutor.relationship === 'Otro' && (
                    <button
                      type="button"
                      className="btn ghost small remove-tutor"
                      onClick={() => removeTutor(tutor.id)}
                      disabled={isLoading}
                    >
                      ✕ Eliminar
                    </button>
                  )}
                </div>

                <div className="row two-cols">
                  <label>
                    <span>Primer Nombre</span>
                    <input
                      placeholder="Primer Nombre"
                      value={tutor.first_name}
                      onChange={(e) => updateTutor(tutor.id, 'first_name', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                  <label>
                    <span>Segundo Nombre</span>
                    <input
                      placeholder="Segundo Nombre"
                      value={tutor.middle_name}
                      onChange={(e) => updateTutor(tutor.id, 'middle_name', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                </div>
                <div className="row two-cols">
                  <label>
                    <span>Primer Apellido</span>
                    <input
                      placeholder="Primer Apellido"
                      value={tutor.last_name}
                      onChange={(e) => updateTutor(tutor.id, 'last_name', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                  <label>
                    <span>Segundo Apellido</span>
                    <input
                      placeholder="Segundo Apellido"
                      value={tutor.second_last_name}
                      onChange={(e) => updateTutor(tutor.id, 'second_last_name', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                </div>
                <div className="row two-cols">
                  <label>
                    <span>Profesión</span>
                    <input
                      placeholder="Profesión"
                      value={tutor.profession}
                      onChange={(e) => updateTutor(tutor.id, 'profession', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                  <label>
                    <span>Cédula de Identidad</span>
                    <input
                      placeholder="Cédula"
                      value={tutor.identification_card}
                      onChange={(e) => updateTutor(tutor.id, 'identification_card', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                </div>
                <div className="row two-cols">
                  <label>
                    <span>Género</span>
                    <select
                      value={tutor.gender}
                      onChange={(e) => updateTutor(tutor.id, 'gender', e.target.value)}
                      disabled={isLoading} className="selection-classes"
                    >
                      <option value="M">Masculino</option>
                      <option value="F">Femenino</option>
                    </select>
                  </label>
                  <label>
                    <span>Lugar de Trabajo</span>
                    <input
                      placeholder="Lugar de Trabajo"
                      value={tutor.work_place}
                      onChange={(e) => updateTutor(tutor.id, 'work_place', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                </div>
                <div className="row">
                  <label>
                    <span>Relación</span>
                    <input
                      placeholder="Relación (Padre/Madre/Otro)"
                      value={tutor.relationship}
                      onChange={(e) => updateTutor(tutor.id, 'relationship', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                </div>
                <div className="row">
                  <label>
                    <span>Dirección</span>
                    <input
                      placeholder="Dirección"
                      value={tutor.home_address}
                      onChange={(e) => updateTutor(tutor.id, 'home_address', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                </div>
                <div className="row two-cols">
                  <label>
                    <span>Email</span>
                    <input
                      placeholder="Email"
                      value={tutor.email_address}
                      onChange={(e) => updateTutor(tutor.id, 'email_address', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                  <label>
                    <span>Teléfono</span>
                    <input
                      placeholder="Teléfono"
                      value={tutor.phone_number}
                      onChange={(e) => updateTutor(tutor.id, 'phone_number', e.target.value)}
                      disabled={isLoading}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>


          <div className="card login-details">
            <h2>Detalles de Login de cuenta</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row two-cols">
              <input
                placeholder="Nombre de usuario"
                value={user.user_name}
                onChange={(e) => setUser({ ...user, user_name: e.target.value })}
                disabled={isLoading}
              />
              <input
                placeholder="Contraseña"
                type="password"
                value={user.password}
                onChange={(e) => setUser({ ...user, password: e.target.value })}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="card contact-info">
            <h2>Información de contacto</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row two-cols">
              <label>
                <span>Teléfono</span>
                <input
                  placeholder="Número de contacto"
                  value={student.phone_number}
                  onChange={(e) => setStudent({ ...student, phone_number: e.target.value })}
                  disabled={isLoading}
                />
              </label>
              <label>
                <span>Email</span>
                <input placeholder="example@gmail.com" disabled={isLoading} />
              </label>
            </div>

            <div className="row">
              <label>
                <span>Dirección de casa</span>
                <input
                  placeholder="Dirección completa"
                  value={student.home_address}
                  onChange={(e) => setStudent({ ...student, home_address: e.target.value })}
                  disabled={isLoading}
                />
              </label>
            </div>
          </div>

          <div className="card specific-info">
            <h2>Información Específica</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row">
              <label>
                <span>Código MINED</span>
                <input
                  placeholder="Código MINED"
                  value={student.code_MINED}
                  onChange={(e) => setStudent({ ...student, code_MINED: e.target.value })}
                  disabled={isLoading}
                />
              </label>
            </div>

            <div className="row toggles">
              <label className="toggle">
                <input type="checkbox" defaultChecked disabled={isLoading} /> Pagó Matrícula
              </label>
              <label className="toggle">
                <input type="checkbox" defaultChecked disabled={isLoading} /> Primer mes pagado
              </label>
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}

export default AddStudent