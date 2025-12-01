import React, { useState, useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './AddTeacher.css'
import { SchoolContext } from '../../context/SchoolContext'

const AddTeacher = () => {
  const {
    addNewTeacherWithAssignments, // ← Esta función ahora también creará el usuario
    schooLevels,
    fetchSchoolLevels,
    fetchTeachers,
    fetchTeacherClasses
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

  // Estados para usuario
  const [userCredentials, setUserCredentials] = useState({
    createUserAccount: false, // Checkbox para crear cuenta
    user_name: '',
    password: '',
    confirmPassword: '',
    user_type: 'teacher'
  })

  const [file, setFile] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})

  // Estados para ASIGNACIÓN DE CLASES
  const [classFilterLevel, setClassFilterLevel] = useState('')
  const [selectedClassIds, setSelectedClassIds] = useState([])

  // Estados para ASIGNACIÓN DE NIVEL COMO GUÍA
  const [selectedHomeroomLevelId, setSelectedHomeroomLevelId] = useState('')

  // Cargar niveles escolares al montar
  useEffect(() => {
    if (schooLevels.length === 0) {
      fetchSchoolLevels()
    }
  }, [fetchSchoolLevels, schooLevels.length])

  // Precargar datos para pruebas
  useEffect(() => {
    // Solo precargar si estamos en desarrollo y no hay datos
    if (process.env.NODE_ENV === 'development') {
      precargarDatosPrueba();
    }
  }, [schooLevels]);

  // Auto-generar nombre de usuario basado en email
  useEffect(() => {
    if (teacher.email_address && !userCredentials.user_name) {
      const username = teacher.email_address.split('@')[0];
      setUserCredentials(prev => ({
        ...prev,
        user_name: username
      }));
    }
  }, [teacher.email_address, userCredentials.user_name]);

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
    const re = /^(\+?505[2578]\d{7})$/;
    return re.test(phone.replace(/\s/g, ''));
  }

  const validateCedula = (ced) => {
    if (!ced) return false;
    return ced.length === 16;
  }

  const validateEmail = (email) => {
    if (!email) return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  const validateMajor = (major) => {
    if (!major) return false;
    return major.trim().length >= 5 && /[a-zA-Záéíóúüñ]/.test(major);
  }

  const validatePassword = (password) => {
    if (!password) return false;
    return password.length >= 6;
  }

  const precargarDatosPrueba = () => {
    setTeacher({
      first_name: 'María',
      middle_name: 'José',
      last_name: 'García',
      second_last_name: 'López',
      gender: 'F',
      phone_number: '+50581234567',
      identification_card: '001-010185-1000A',
      major: 'Lic. en Educación Primaria',
      email_address: 'maria.garcia@escuela.edu',
      status: true
    });

    // Habilitar creación de usuario en datos de prueba
    setUserCredentials(prev => ({
      ...prev,
      createUserAccount: true,
      user_name: 'maria.garcia',
      password: 'password123',
      confirmPassword: 'password123'
    }));

    if (schooLevels.length > 0) {
      const todasLasClases = schooLevels.flatMap(level => level.level_classes);
      if (todasLasClases.length > 0) {
        const clasesParaPrecargar = todasLasClases.slice(0, 2).map(cls => cls.level_classesid);
        setSelectedClassIds(clasesParaPrecargar);
      }

      const nivelesDisponibles = schooLevels.filter(level => !level.teacherid);
      if (nivelesDisponibles.length > 0) {
        setSelectedHomeroomLevelId(nivelesDisponibles[0].school_levelid.toString());
      }
    }
  };

  // Obtener TODAS las clases disponibles para el filtro
  const allClasses = schooLevels.flatMap(level => 
    level.level_classes.map(cls => ({
      ...cls,
      level_name: `${level.grade} ${level.level}`,
      level_id: level.school_levelid
    }))
  )

  // Clases filtradas por nivel seleccionado
  const filteredClasses = classFilterLevel
    ? allClasses.filter(cls => cls.level_id === Number(classFilterLevel))
    : allClasses

  // Niveles disponibles para asignar como guía
  const availableHomeroomLevels = schooLevels.filter(level => !level.teacherid)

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

  const handleUserCredentialsChange = (field, value) => {
    setUserCredentials(prev => ({
      ...prev,
      [field]: value
    }));
  }

  // Función para precargar datos manualmente
  const precargarDatosManual = () => {
    setTeacher({
      first_name: 'Carlos',
      middle_name: 'Antonio',
      last_name: 'Rodríguez',
      second_last_name: 'Martínez',
      gender: 'M',
      phone_number: '+50582345678',
      identification_card: '002-020290-2000B',
      major: 'Lic. en Matemáticas',
      email_address: 'carlos.rodriguez@escuela.edu',
      status: true
    });

    // Habilitar creación de usuario
    setUserCredentials({
      createUserAccount: true,
      user_name: 'carlos.rodriguez',
      password: 'password123',
      confirmPassword: 'password123',
      user_type: 'teacher'
    });

    if (allClasses.length > 0) {
      const clasesAleatorias = allClasses
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map(cls => cls.level_classesid);
      setSelectedClassIds(clasesAleatorias);
    }

    if (availableHomeroomLevels.length > 0) {
      const nivelAleatorio = availableHomeroomLevels[
        Math.floor(Math.random() * availableHomeroomLevels.length)
      ];
      setSelectedHomeroomLevelId(nivelAleatorio.school_levelid.toString());
    }

    alert('Datos de prueba cargados. Revisa el formulario antes de enviar.');
  };

  // Función para limpiar todos los datos
  const limpiarFormulario = () => {
    setTeacher({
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
    });
    setUserCredentials({
      createUserAccount: false,
      user_name: '',
      password: '',
      confirmPassword: '',
      user_type: 'teacher'
    });
    setFile(null);
    setSelectedClassIds([]);
    setSelectedHomeroomLevelId('');
    setClassFilterLevel('');
    setErrors({});
    alert('Formulario limpiado.');
  };

  // NUEVA FUNCIÓN HANDLESUBMIT ACTUALIZADA
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isLoading) return

    // Validaciones
    const newErrors = {};

    // Validación de datos del teacher
    if (!hasAtLeastNVowelsAndConsonants(teacher.first_name)) {
      newErrors.first_name = 'Primer nombre inválido: mínimo 3 letras, 1 vocal y 2 consonantes.';
    }
    if (!hasAtLeastNVowelsAndConsonants(teacher.last_name)) {
      newErrors.last_name = 'Primer apellido inválido: mínimo 3 letras, 1 vocal y 2 consonantes.';
    }

    if (teacher.phone_number && !validatePhone(teacher.phone_number)) {
      newErrors.phone_number = 'Teléfono inválido. Ej: +5057xxxxxxx, +5052xxxxxxx, 5055xxxxxxx';
    }

    if (teacher.identification_card && !validateCedula(teacher.identification_card)) {
      newErrors.identification_card = 'Cédula inválida: debe tener exactamente 16 caracteres.';
    }

    if (!teacher.email_address) {
      newErrors.email_address = 'El correo electrónico es obligatorio.';
    } else if (!validateEmail(teacher.email_address)) {
      newErrors.email_address = 'Formato de correo electrónico inválido.';
    }

    if (!teacher.major) {
      newErrors.major = 'La especialidad/título es obligatoria.';
    } else if (!validateMajor(teacher.major)) {
      newErrors.major = 'Especialidad inválida: mínimo 5 caracteres y debe contener texto.';
    }

    // Validación de asignaciones
    if (selectedClassIds.length === 0 && !selectedHomeroomLevelId) {
      newErrors.assignments = 'Debe asignar al menos una clase o designar como guía de nivel.';
    }

    // Validación de usuario (si se va a crear cuenta)
    if (userCredentials.createUserAccount) {
      if (!userCredentials.user_name.trim()) {
        newErrors.user_name = 'El nombre de usuario es requerido.';
      }
      
      if (!userCredentials.password) {
        newErrors.password = 'La contraseña es requerida.';
      } else if (!validatePassword(userCredentials.password)) {
        newErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
      }
      
      if (userCredentials.password !== userCredentials.confirmPassword) {
        newErrors.confirmPassword = 'Las contraseñas no coinciden.';
      }
    }

    // Si hay errores, detener el envío
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsLoading(true)

    try {
      // 1. Preparar datos del teacher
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

      // 2. Preparar datos del usuario si está habilitado
      const userData = userCredentials.createUserAccount ? {
        user_name: userCredentials.user_name.trim(),
        password: userCredentials.password,
        user_type: userCredentials.user_type || 'teacher'
      } : null;

      console.log('📤 Enviando datos completos al backend:', {
        teacherData,
        schoolLevelId: selectedHomeroomLevelId ? Number(selectedHomeroomLevelId) : null,
        levelClassIds: selectedClassIds,
        userData: userData ? { ...userData, password: '***' } : null,
        hasFile: !!file
      });

      // 3. Llamar a la función actualizada del contexto
      // Ahora addNewTeacherWithAssignments también acepta el parámetro user
      const response = await addNewTeacherWithAssignments({
        teacher: teacherData,
        file,
        homeroomLevelId: selectedHomeroomLevelId ? Number(selectedHomeroomLevelId) : null,
        levelClassIds: selectedClassIds,
        user: userData  // ← NUEVO: pasar datos del usuario aquí
      });

      console.log('✅ Respuesta del backend:', response);

      // 4. Refrescar listas
      await Promise.all([
        fetchTeachers(),
        fetchTeacherClasses?.()
      ]);

      // 5. Mostrar mensaje de éxito basado en la respuesta
      let successMessage = '✅ Maestro agregado exitosamente';
      if (userData) {
        successMessage += ' con cuenta de usuario creada';
        
        // Mostrar detalles del usuario creado si están en la respuesta
        if (response.user) {
          successMessage += `\nUsuario: ${response.user.user_name}`;
        }
      }
      
      alert(successMessage);
      navigate('/teachers');

    } catch (error) {
      console.error('❌ Error al agregar maestro:', error);
      
      // Manejo de errores más detallado
      let errorMessage = 'Error al registrar el maestro';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      // Si es error de validación, mostrar detalles
      if (error.response?.data?.errors) {
        const validationErrors = error.response.data.errors;
        errorMessage += `\n\nErrores de validación:\n${Object.values(validationErrors).join('\n')}`;
      }
      
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  const handleCancel = () => {
    navigate('/teachers');
  }

  return (
    <div className="add-teacher-page">
      <header className="add-teacher-header">
        <h1>Registrar Nuevo Maestro</h1>
        <div className="header-actions">
          {/* Botones de utilidad para desarrollo */}
          {process.env.NODE_ENV === 'development' && (
            <>
              <button 
                type="button" 
                className="btn secondary" 
                onClick={precargarDatosManual}
                disabled={isLoading}
              >
                Precargar Datos
              </button>
              <button 
                type="button" 
                className="btn warning" 
                onClick={limpiarFormulario}
                disabled={isLoading}
              >
                Limpiar
              </button>
            </>
          )}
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
        {/* Mostrar errores generales */}
        {errors.assignments && (
          <div className="error-message global-error">
            {errors.assignments}
          </div>
        )}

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
                placeholder="Ej: María"
                className={errors.first_name ? 'error' : ''}
              />
              {errors.first_name && <small className="error">{errors.first_name}</small>}
            </label>
            <label>
              <span>Segundo Nombre</span>
              <input
                value={teacher.middle_name}
                onChange={e => setTeacher({ ...teacher, middle_name: e.target.value })}
                disabled={isLoading}
                placeholder="Ej: José"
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
                placeholder="Ej: García"
                className={errors.last_name ? 'error' : ''}
              />
              {errors.last_name && <small className="error">{errors.last_name}</small>}
            </label>
            <label>
              <span>Segundo Apellido</span>
              <input
                value={teacher.second_last_name}
                onChange={e => setTeacher({ ...teacher, second_last_name: e.target.value })}
                disabled={isLoading}
                placeholder="Ej: López"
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
                className={errors.phone_number ? 'error' : ''}
              />
              {errors.phone_number && <small className="error">{errors.phone_number}</small>}
            </label>
            <label>
              <span>Email *</span>
              <input
                type="email"
                value={teacher.email_address}
                onChange={e => setTeacher({ ...teacher, email_address: e.target.value })}
                required
                disabled={isLoading}
                placeholder="ejemplo@escuela.edu"
                className={errors.email_address ? 'error' : ''}
              />
              {errors.email_address && <small className="error">{errors.email_address}</small>}
            </label>
          </div>

          <label>
            <span>Cédula de Identidad</span>
            <input
              value={teacher.identification_card}
              onChange={e => setTeacher({ ...teacher, identification_card: e.target.value })}
              placeholder="001-010190-0001A"
              disabled={isLoading}
              className={errors.identification_card ? 'error' : ''}
            />
            {errors.identification_card && <small className="error">{errors.identification_card}</small>}
          </label>

          <label>
            <span>Especialidad / Título *</span>
            <input
              value={teacher.major}
              onChange={e => setTeacher({ ...teacher, major: e.target.value })}
              placeholder="Lic. en Matemáticas, Educación Primaria, etc."
              disabled={isLoading}
              className={errors.major ? 'error' : ''}
            />
            {errors.major && <small className="error">{errors.major}</small>}
          </label>
        </section>

        {/* === INFORMACIÓN DE USUARIO === */}
        <section className="card">
          <h2>Cuenta de Usuario</h2>
          <p className="section-description">
            Crear una cuenta de usuario para que el maestro pueda acceder al sistema
          </p>

          <label className="toggle">
            <input
              type="checkbox"
              checked={userCredentials.createUserAccount}
              onChange={(e) => handleUserCredentialsChange('createUserAccount', e.target.checked)}
              disabled={isLoading}
            />
            <span>Crear cuenta de usuario</span>
          </label>

          {userCredentials.createUserAccount && (
            <>
              <label>
                <span>Nombre de Usuario *</span>
                <input
                  type="text"
                  value={userCredentials.user_name}
                  onChange={(e) => handleUserCredentialsChange('user_name', e.target.value)}
                  disabled={isLoading}
                  placeholder="Ej: maria.garcia"
                  className={errors.user_name ? 'error' : ''}
                />
                {errors.user_name && <small className="error">{errors.user_name}</small>}
                <small className="field-info">
                  Se sugiere usar el email sin el dominio o un nombre fácil de recordar
                </small>
              </label>

              <div className="row two-cols">
                <label>
                  <span>Contraseña *</span>
                  <input
                    type="password"
                    value={userCredentials.password}
                    onChange={(e) => handleUserCredentialsChange('password', e.target.value)}
                    disabled={isLoading}
                    placeholder="Mínimo 6 caracteres"
                    className={errors.password ? 'error' : ''}
                  />
                  {errors.password && <small className="error">{errors.password}</small>}
                </label>

                <label>
                  <span>Confirmar Contraseña *</span>
                  <input
                    type="password"
                    value={userCredentials.confirmPassword}
                    onChange={(e) => handleUserCredentialsChange('confirmPassword', e.target.value)}
                    disabled={isLoading}
                    placeholder="Repite la contraseña"
                    className={errors.confirmPassword ? 'error' : ''}
                  />
                  {errors.confirmPassword && <small className="error">{errors.confirmPassword}</small>}
                </label>
              </div>

              <label>
                <span>Tipo de Usuario</span>
                <select
                  value={userCredentials.user_type}
                  onChange={(e) => handleUserCredentialsChange('user_type', e.target.value)}
                  disabled={isLoading}
                >
                  <option value="teacher">Maestro</option>
                  <option value="admin">Administrador</option>
                </select>
                <small className="field-info">
                  La cuenta se asociará automáticamente al maestro creado
                </small>
              </label>
            </>
          )}
        </section>

        {/* === ASIGNACIÓN DE CLASES === */}
        <section className="card">
          <h2>Asignación de Clases</h2>
          <p className="section-description">
            El maestro puede impartir clases de cualquier nivel escolar
          </p>

          <label>
            <span>Filtrar clases por nivel escolar</span>
            <select
              value={classFilterLevel}
              onChange={e => setClassFilterLevel(e.target.value)}
              disabled={isLoading}
            >
              <option value="">Todos los niveles</option>
              {schooLevels.map(level => (
                <option key={level.school_levelid} value={level.school_levelid}>
                  {level.grade} {level.level}
                </option>
              ))}
            </select>
          </label>

          <div className="classes-selection">
            <h3>Clases que impartirá (selecciona todas las que apliquen)</h3>
            <div className="checkbox-grid">
              {filteredClasses.length === 0 ? (
                <p>No hay clases disponibles {classFilterLevel ? 'para este nivel' : ''}.</p>
              ) : (
                filteredClasses.map(cls => (
                  <label key={cls.level_classesid} className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedClassIds.includes(cls.level_classesid)}
                      onChange={() => toggleClassSelection(cls.level_classesid)}
                      disabled={isLoading}
                    />
                    <span>
                      {cls.class_name} 
                      <small> ({cls.level_name})</small>
                      {selectedClassIds.includes(cls.level_classesid) && ' ✓'}
                    </span>
                  </label>
                ))
              )}
            </div>
            {selectedClassIds.length > 0 && (
              <p className="selection-count">
                {selectedClassIds.length} clase(s) seleccionada(s)
              </p>
            )}
          </div>
        </section>

        {/* === ASIGNACIÓN COMO GUÍA (HOMEROOM TEACHER) === */}
        <section className="card">
          <h2>Asignación como Guía (Homeroom Teacher)</h2>
          <p className="section-description">
            El maestro será el tutor principal de un nivel escolar (opcional)
          </p>

          <label>
            <span>Nivel Escolar como Guía</span>
            <select
              value={selectedHomeroomLevelId}
              onChange={e => setSelectedHomeroomLevelId(e.target.value)}
              disabled={isLoading}
            >
              <option value="">No asignar como guía</option>
              {availableHomeroomLevels.map(level => (
                <option key={level.school_levelid} value={level.school_levelid}>
                  {level.grade} {level.level}
                </option>
              ))}
            </select>
          </label>

          {availableHomeroomLevels.length === 0 && (
            <p className="info-message">
              Todos los niveles escolares ya tienen maestros guía asignados.
            </p>
          )}

          {selectedHomeroomLevelId && (
            <div className="selected-homeroom">
              <p>
                <strong>Será guía de:</strong> {
                  availableHomeroomLevels.find(level => 
                    level.school_levelid === Number(selectedHomeroomLevelId)
                  )?.grade
                } {
                  availableHomeroomLevels.find(level => 
                    level.school_levelid === Number(selectedHomeroomLevelId)
                  )?.level
                }
              </p>
            </div>
          )}
        </section>
      </form>
    </div>
  )
}

export default AddTeacher