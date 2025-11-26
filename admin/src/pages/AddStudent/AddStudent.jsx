import React, { useState } from 'react'
import './AddStudent.css'

const AddStudent = () => {
  const [selectedTutorType, setSelectedTutorType] = useState('padre')
  const [tutors, setTutors] = useState([
    {
      id: 1,
      type: 'padre',
      name: '',
      contactMethods: [{ type: 'email', value: '' }, { type: 'phone', value: '' }],
      occupation: ''
    },
    {
      id: 2,
      type: 'madre',
      name: '',
      contactMethods: [{ type: 'email', value: '' }, { type: 'phone', value: '' }],
      occupation: ''
    }
  ])

  const addTutor = () => {
    const newTutor = {
      id: Date.now(),
      type: 'otro',
      name: '',
      contactMethods: [{ type: 'email', value: '' }, { type: 'phone', value: '' }],
      occupation: ''
    }
    setTutors([...tutors, newTutor])
    setSelectedTutorType('otro')
  }

  const removeTutor = (id) => {
    if (tutors.length > 2) {
      const updatedTutors = tutors.filter(tutor => tutor.id !== id)
      setTutors(updatedTutors)
      if (updatedTutors.length > 0) {
        setSelectedTutorType(updatedTutors[0].type)
      }
    }
  }

  const updateTutor = (id, field, value) => {
    setTutors(tutors.map(tutor => 
      tutor.id === id ? { ...tutor, [field]: value } : tutor
    ))
  }

  const updateContactMethod = (tutorId, index, field, value) => {
    setTutors(tutors.map(tutor => {
      if (tutor.id === tutorId) {
        const updatedMethods = [...tutor.contactMethods]
        updatedMethods[index] = { ...updatedMethods[index], [field]: value }
        return { ...tutor, contactMethods: updatedMethods }
      }
      return tutor
    }))
  }

  const addContactMethod = (tutorId) => {
    setTutors(tutors.map(tutor => 
      tutor.id === tutorId 
        ? { 
            ...tutor, 
            contactMethods: [...tutor.contactMethods, { type: 'email', value: '' }]
          } 
        : tutor
    ))
  }

  const removeContactMethod = (tutorId, index) => {
    setTutors(tutors.map(tutor => {
      if (tutor.id === tutorId && tutor.contactMethods.length > 1) {
        const updatedMethods = tutor.contactMethods.filter((_, i) => i !== index)
        return { ...tutor, contactMethods: updatedMethods }
      }
      return tutor
    }))
  }

  const getTutorLabel = (type) => {
    const labels = {
      padre: 'Padre',
      madre: 'Madre',
      otro: 'Otro Tutor'
    }
    return labels[type] || 'Tutor'
  }

  const handleTutorTypeChange = (tutorId, newType) => {
    setTutors(tutors.map(tutor => 
      tutor.id === tutorId ? { ...tutor, type: newType } : tutor
    ))
    setSelectedTutorType(newType)
  }

  const showTutorFields = (tutorType) => {
    return tutorType === 'padre' || tutorType === 'madre' || tutorType === 'otro'
  }

  return (
    <div className="add-student-page">
      <header className="add-student-header">
        <h1>Matricular Estudiante</h1>
        <div className="header-actions">
          <button className="btn ghost">Cancelar</button>
          <button className="btn ghost">Reset</button>
          <button className="btn primary">Guardar</button>
        </div>
      </header>
      <main className="add-student-grid">
        <section className="left-col">
          <div className="card basic-info">
            <h2>Información Básica</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row two-cols">
              <label>
                <span>Nombres</span>
                <input placeholder="Nombres" />
              </label>
              <label>
                <span>Apellidos</span>
                <input placeholder="Apellidos" />
              </label>
            </div>
            <div className='inset-side'>
              <div className="inset-left__side">
                <div className="row two-cols">
                  <label className="field-inline">
                    <span>Género</span>
                    <div className="radios">
                      <label className='gender-input' ><input type="radio" name="gender" defaultChecked /> Masculino</label>
                      <label className='gender-input' ><input type="radio" name="gender" /> Femenino</label>
                    </div>
                  </label>
                </div>
                <div className="date-field row">
                  <label>
                    <span>Fecha Nac.</span>
                    <input type="date" />
                  </label>
                </div>
                <div className="row two-cols">
                  <label>
                    <span>Nivel</span>
                    <select className='selection-classes'>
                      <option>Seleccione</option>
                    </select>
                  </label>
                  <label>
                    <span>Clase</span>
                    <select className='selection-classes'>
                      <option>Seleccione</option>
                    </select>
                  </label>
                </div>
              </div>
              <div className="inset-right__side">
                <div className="row">
                  <div className="file-drop">
                    <div className="file-icon">📎</div>
                    <p>Arrastra el archivo acá</p>
                    <button className="btn small">Selecciona</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card tutors">
            <div className="tutors-header">
              <h2>Detalles de Tutores</h2>
              <button className="btn primary small" onClick={addTutor}>
                + Agregar Otros
              </button>
            </div>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            
            <div className="tutor-type-selector">
              <label>
                <span>Seleccionar Tutor</span>
                <select 
                  value={selectedTutorType}
                  onChange={(e) => setSelectedTutorType(e.target.value)}
                  className="tutor-type-select"
                >
                  {tutors.map(tutor => (
                    <option key={tutor.id} value={tutor.type}>
                      {getTutorLabel(tutor.type)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            
            {tutors.map((tutor) => (
              <div key={tutor.id} className="tutor-section" style={{ 
                display: tutor.type === selectedTutorType ? 'block' : 'none' 
              }}>
                <div className="tutor-header">
                  <h3>{getTutorLabel(tutor.type)}</h3>
                  {tutor.type === 'otro' && (
                    <button 
                      className="btn ghost small remove-tutor"
                      onClick={() => removeTutor(tutor.id)}
                    >
                      ✕ Eliminar
                    </button>
                  )}
                </div>
                
                {showTutorFields(tutor.type) && (
                  <>
                    <div className="row two-cols">
                      <label>
                        <span>Nombre Completo</span>
                        <input 
                          placeholder="Nombre completo" 
                          value={tutor.name}
                          onChange={(e) => updateTutor(tutor.id, 'name', e.target.value)}
                        />
                      </label>
                      <label>
                        <span>Ocupación</span>
                        <input 
                          placeholder="Ej: Médico, Ingeniero, etc." 
                          value={tutor.occupation}
                          onChange={(e) => updateTutor(tutor.id, 'occupation', e.target.value)}
                        />
                      </label>
                    </div>

                    <div className="contact-methods">
                      <div className="contact-methods-header">
                        <span>Métodos de Contacto</span>
                        <button 
                          className="btn ghost small"
                          onClick={() => addContactMethod(tutor.id)}
                        >
                          + Agregar Contacto
                        </button>
                      </div>
                      
                      {tutor.contactMethods.map((contact, contactIndex) => (
                        <div key={contactIndex} className="contact-method-row">
                          <select 
                            value={contact.type}
                            onChange={(e) => updateContactMethod(tutor.id, contactIndex, 'type', e.target.value)}
                            className="contact-type-select"
                          >
                            <option value="email">Email</option>
                            <option value="phone">Teléfono</option>
                          </select>
                          <input 
                            placeholder={
                              contact.type === 'email' ? 'ejemplo@gmail.com' : 
                              contact.type === 'phone' ? 'Número de teléfono' :
                              'Información de contacto'
                            }
                            value={contact.value}
                            onChange={(e) => updateContactMethod(tutor.id, contactIndex, 'value', e.target.value)}
                          />
                          {tutor.contactMethods.length > 1 && (
                            <button 
                              className="btn ghost small remove-contact"
                              onClick={() => removeContactMethod(tutor.id, contactIndex)}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </section>

        <aside className="right-col">
          <div className="card login-details">
            <h2>Detalles de Login de cuenta</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row two-cols">
              <input placeholder="Nombre de usuario" />
              <input placeholder="Contraseña" />
            </div>
          </div>

          <div className="card contact-info">
            <h2>Información de contacto</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row two-cols">
              <label>
                <span>Teléfono</span>
                <input placeholder="Número de contacto" />
              </label>
              <label>
                <span>Email</span>
                <input placeholder="example@gmail.com" />
              </label>
            </div>

            <div className="row">
              <label>
                <span>Dirección de casa</span>
                <input placeholder="Área o distrito" />
              </label>
            </div>
            <div className="row three-cols">
              <input placeholder="Localidad (Colonia, barrio, etc)" />
              <input placeholder="Distrito" />
            </div>
            <div className="row three-cols">
              <input placeholder="Ciudad" />
              <input placeholder="Departamento" />
              <div />
            </div>
          </div>

          <div className="card specific-info">
            <h2>Información Específica</h2>
            <hr style={{ marginBottom: "20px", border: "none", borderTop: "1px solid #BFBFBF" }} />
            <div className="row">
              <label>
                <span>Código MINED</span>
                <input placeholder="Código MINED" />
              </label>
            </div>

            <div className="row toggles">
              <label className="toggle"><input type="checkbox" defaultChecked /> Pagó Matrícula</label>
              <label className="toggle"><input type="checkbox" defaultChecked /> Primer mes pagado</label>
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}

export default AddStudent