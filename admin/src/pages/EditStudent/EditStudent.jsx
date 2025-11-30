import React, { useState, useContext, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './EditStudent.css'
import { SchoolContext } from '../../context/SchoolContext'

const EditStudent = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  console.log('🆔 ID obtenido de useParams():', id)
  console.log('📝 Tipo de ID:', typeof id)
  console.log('✅ ID válido?:', id && id !== 'undefined' && id !== 'null')

  const {
    fetchStudentCompleteInfo,
    studentCompleteInfo,
    updateStudentComplete,
  } = useContext(SchoolContext)
   console.log('🔍 CONTEXTO - studentCompleteInfo:', studentCompleteInfo)
  console.log('🔍 CONTEXTO - fetchStudentCompleteInfo:', typeof fetchStudentCompleteInfo)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingData, setIsLoadingData] = useState(true)

  // Estados con la misma estructura que AddStudent
  const [student, setStudent] = useState({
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

  const [file, setFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)

  const [tutors, setTutors] = useState([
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

  const [academicData, setAcademicData] = useState({
    grade_of_entry: '',
    school_of_origin: '',
    reason_of_admision: '',
    general_observs: 'N/A'
  })

  const [tuitionData, setTuitionData] = useState({
    tuitionid: 1,
    discountid: null,
    school_levelid: '',
    tuition_date: new Date().toISOString().split('T')[0],
    scholarship: false
  })

  const [user, setUser] = useState({
    user_name: '',
    password: ''
  })

  // Estados adicionales para UI
  const [selectedTutorIndex, setSelectedTutorIndex] = useState(0)

  // Cargar datos del estudiante
  useEffect(() => {
    const loadStudentData = async () => {
      if (id) {
        try {
          setIsLoadingData(true)
          await fetchStudentCompleteInfo(id)
        } catch (error) {
          console.error('Error cargando datos del estudiante:', error)
          alert('Error al cargar los datos del estudiante')
        } finally {
          setIsLoadingData(false)
        }
      }
    }

    loadStudentData()
  }, [id, fetchStudentCompleteInfo])

  // Actualizar estados cuando lleguen los datos
  useEffect(() => {
  if (studentCompleteInfo) {
    setStudent({
      first_name: studentCompleteInfo.student?.first_name || '',
      middle_name: studentCompleteInfo.student?.middle_name || '',
      last_name: studentCompleteInfo.student?.last_name || '',
      second_last_name: studentCompleteInfo.student?.second_last_name || '',
      gender: studentCompleteInfo.student?.gender || 'M',
      birth_date: studentCompleteInfo.student?.birth_date || '',
      home_address: studentCompleteInfo.student?.home_address || '',
      illnesses: studentCompleteInfo.student?.illnesses || 'N/A',
      phone_number: studentCompleteInfo.student?.phone_number || '',
      code_MINED: studentCompleteInfo.student?.code_MINED || ''
    });

    if (studentCompleteInfo.tutors && studentCompleteInfo.tutors.length > 0) {
      const mappedTutors = studentCompleteInfo.tutors.map((tutor, index) => ({
        id: tutor.tutorid || index + 1,
        first_name: tutor.first_name || '',
        middle_name: tutor.middle_name || '',
        last_name: tutor.last_name || '',
        second_last_name: tutor.second_last_name || '',
        profession: tutor.profession || '',
        identification_card: tutor.identification_card || '',
        gender: tutor.gender || (index === 0 ? 'M' : 'F'),
        work_place: tutor.work_place || '',
        relationship: tutor.relationship || (index === 0 ? 'Padre' : 'Madre'),
        home_address: tutor.home_address || '',
        email_address: tutor.email_address || '',
        phone_number: tutor.phone_number || ''
      }));
      setTutors(mappedTutors);
    }

    setAcademicData({
      grade_of_entry: studentCompleteInfo.academicData?.grade_of_entry || '',
      school_of_origin: studentCompleteInfo.academicData?.school_of_origin || '',
      reason_of_admision: studentCompleteInfo.academicData?.reason_of_admision || '',
      general_observs: studentCompleteInfo.academicData?.general_observs || 'N/A'
    });

    setTuitionData({
      tuitionid: studentCompleteInfo.tuitionData?.tuitionid || 1,
      discountid: studentCompleteInfo.tuitionData?.discountid || null,
      school_levelid: studentCompleteInfo.tuitionData?.school_levelid || '',
      tuition_date: studentCompleteInfo.tuitionData?.tuition_date || new Date().toISOString().split('T')[0],
      scholarship: studentCompleteInfo.tuitionData?.scholarship || false
    });

    setUser({
      user_name: studentCompleteInfo.user?.user_name || '',
      password: studentCompleteInfo.user?.password || ''
    });

    if (studentCompleteInfo.student?.photo) {
      setPhotoPreview(studentCompleteInfo.student.photo);
    }
  }     
}, [studentCompleteInfo]);


  // Funciones para manejar tutores (igual que AddStudent)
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
    const newFile = e.target.files[0]
    if (newFile) {
      setFile(newFile)
      setPhotoPreview(URL.createObjectURL(newFile))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Preparar datos en el formato esperado por el backend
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
        user: user.user_name?.trim() ? {
          user_name: user.user_name.trim(),
          password: user.password || 'password' // En edición, si no se cambia la contraseña, mantener la actual
        } : null,
        file: file
      }

      console.log('📤 DATOS ACTUALIZADOS A ENVIAR:', studentData)

      await updateStudentComplete(id, studentData)

      alert('✅ Estudiante actualizado exitosamente')
      navigate('/students')

    } catch (error) {
      console.error('💥 ERROR COMPLETO:', error)
      
      if (error.response?.data) {
        console.error('📊 Datos de respuesta del error:', error.response.data)
        alert(`Error ${error.response.status}: ${JSON.stringify(error.response.data)}`)
      } else {
        alert('Error al actualizar estudiante: ' + (error.message || 'Error desconocido'))
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelClick = () => {
    navigate('/students')
  }

  if (isLoadingData) {
    return (
      <div className="edit-student-page">
        <div className="loading">Cargando datos del estudiante...</div>
      </div>
    )
  }

  return (
    <div className="edit-student-page">
      <header className="edit-student-header">
        <h1>Editar Estudiante</h1>
        <div className="header-actions">
          <button type="button" className="btn ghost" onClick={handleCancelClick}>Cancelar</button>
          <button
            type="button"
            className="btn primary"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </header>
      <main className="edit-student-grid">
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
                    <div className="file-icon">
                      {photoPreview ? (
                        <img 
                          src={photoPreview} 
                          alt="Preview" 
                          style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px'}}
                        />
                      ) : (
                        "📎"
                      )}
                    </div>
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

export default EditStudent