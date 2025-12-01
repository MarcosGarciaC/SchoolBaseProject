import React, { useState, useContext, useEffect } from "react";
import { SchoolContext } from "../../context/SchoolContext";
import "./Settings.css";

const Settings = () => {
  const {
    // Matrícula
    fetchTuitionByLevel,
    updateTuitionByLevel,
    tuitionByLevel,

    // Descuentos
    fetchDiscountByType,
    updateDiscountByType,
    discountByType,

    // Niveles → Grados → Mensualidad
    levels,
    grades,
    fetchLevels,
    fetchGradesByLevel,
    fetchMonthlyPayment,
    updateMonthlyPayment,

    // Maestro guía
    fetchTeacherGuide,
    updateTeacherGuide,
    activeTeachers,          
    fetchActiveTeachers,
    
    teacherClasses,
    fetchTeacherClasses,
    assignTeacherClass,
    exchangeTeacherClasses,
    fetchFreeClasses,
    freeClasses,
  } = useContext(SchoolContext);

  // -------------------------
  // ESTADOS GENERALES
  // -------------------------
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  // Función para validar números positivos
  const validatePositiveNumber = (value, fieldName) => {
    if (value === "" || value === null || value === undefined) return "";
    
    const num = Number(value);
    if (isNaN(num)) {
      return `El valor para ${fieldName} debe ser un número`;
    }
    if (num < 0) {
      return `El valor para ${fieldName} no puede ser negativo`;
    }
    if (!/^\d*\.?\d*$/.test(value.toString())) {
      return `El valor para ${fieldName} contiene caracteres inválidos`;
    }
    return "";
  };

  // Función para formatear números (eliminar ceros a la izquierda)
  const formatNumberInput = (value) => {
    if (value === "" || value === "0") return "";
    // Eliminar ceros iniciales
    const formatted = value.replace(/^0+/, '');
    return formatted === "" ? "" : formatted;
  };

  // Función para mostrar mensaje de éxito
  const showSuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  // -------------------------
  // MATRÍCULA
  // -------------------------
  const availableLevels = ["Preescolar", "Primaria", "Secundaria"];
  const [selectedLevel, setSelectedLevel] = useState("");
  const [formData, setFormData] = useState({
    tuition_fee: "",
    forniture: "",
    technology: "",
    library: "",
    school_ensurance: "",
    status: true,
  });

  useEffect(() => {
    if (selectedLevel) fetchTuitionByLevel(selectedLevel);
  }, [selectedLevel, fetchTuitionByLevel]);

  useEffect(() => {
    if (tuitionByLevel && tuitionByLevel.length > 0) {
      const data = tuitionByLevel[0];
      setFormData({
        tuition_fee: data.tuition_fee?.toString() || "",
        forniture: data.forniture?.toString() || "",
        technology: data.technology?.toString() || "",
        library: data.library?.toString() || "",
        school_ensurance: data.school_ensurance?.toString() || "",
        status: data.status,
      });
      setErrors({});
    }
  }, [tuitionByLevel]);

  const handleTuitionChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      // Validar solo números para campos numéricos
      if (name !== "status") {
        // Permitir solo números y punto decimal
        const regex = /^[0-9]*\.?[0-9]*$/;
        if (!regex.test(value) && value !== "") return;
        
        // Formatear el número
        const formattedValue = formatNumberInput(value);
        
        // Validar que no sea negativo
        const numValue = Number(formattedValue);
        if (numValue < 0) return;
        
        setFormData((prev) => ({
          ...prev,
          [name]: formattedValue,
        }));

        // Limpiar error si existe
        if (errors[name]) {
          setErrors(prev => ({ ...prev, [name]: "" }));
        }
      }
    }
  };

  const validateTuitionForm = () => {
    const newErrors = {};
    const fields = [
      { name: "tuition_fee", label: "Precio de Matrícula" },
      { name: "forniture", label: "Mobiliario" },
      { name: "technology", label: "Tecnología" },
      { name: "library", label: "Biblioteca" },
      { name: "school_ensurance", label: "Seguro Escolar" },
    ];

    fields.forEach(field => {
      const value = formData[field.name];
      const error = validatePositiveNumber(value, field.label);
      if (error) newErrors[field.name] = error;
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveTuition = async () => {
    if (!selectedLevel) {
      alert("Por favor seleccione un nivel");
      return;
    }

    if (!validateTuitionForm()) {
      alert("Por favor corrija los errores antes de guardar");
      return;
    }

    try {
      await updateTuitionByLevel(selectedLevel, {
        ...formData,
        tuition_fee: Number(formData.tuition_fee) || 0,
        forniture: Number(formData.forniture) || 0,
        technology: Number(formData.technology) || 0,
        library: Number(formData.library) || 0,
        school_ensurance: Number(formData.school_ensurance) || 0,
      });
      showSuccess("Datos de matrícula actualizados correctamente.");
    } catch {
      alert("Error al actualizar matrícula.");
    }
  };

  // -------------------------
  // DESCUENTOS
  // -------------------------
  const discountTypes = ["Hermanos", "Excelencia Académica", "Becado"];
  const [selectedType, setSelectedType] = useState("");
  const [percent, setPercent] = useState("");

  useEffect(() => {
    if (selectedType) fetchDiscountByType(selectedType);
  }, [selectedType, fetchDiscountByType]);

  useEffect(() => {
    if (discountByType && discountByType.length > 0) {
      setPercent(discountByType[0].percent?.toString() || "");
    }
  }, [discountByType]);

  const handlePercentChange = (e) => {
    const value = e.target.value;
    
    // Permitir solo números
    const regex = /^[0-9]*\.?[0-9]*$/;
    if (!regex.test(value) && value !== "") return;
    
    // Validar rango 0-100
    const numValue = Number(value);
    if (numValue > 100) return;
    
    // Formatear el número
    const formattedValue = formatNumberInput(value);
    setPercent(formattedValue);
    
    // Limpiar error si existe
    if (errors.percent) {
      setErrors(prev => ({ ...prev, percent: "" }));
    }
  };

  const validateDiscount = () => {
    const newErrors = {};
    
    if (percent === "") {
      newErrors.percent = "El porcentaje es requerido";
    } else {
      const numPercent = Number(percent);
      if (isNaN(numPercent)) {
        newErrors.percent = "El porcentaje debe ser un número";
      } else if (numPercent < 0) {
        newErrors.percent = "El porcentaje no puede ser negativo";
      } else if (numPercent > 100) {
        newErrors.percent = "El porcentaje no puede ser mayor a 100";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveDiscount = async () => {
    if (!selectedType) {
      alert("Por favor seleccione un tipo de descuento");
      return;
    }

    if (!validateDiscount()) {
      alert("Por favor corrija los errores antes de guardar");
      return;
    }

    try {
      await updateDiscountByType(selectedType, Number(percent));
      showSuccess("Descuento actualizado correctamente.");
    } catch {
      alert("Error al actualizar descuento.");
    }
  };

  // -------------------------
  // MENSUALIDADES Y MAESTRO GUÍA
  // -------------------------
  const [selectedSchoolLevel, setSelectedSchoolLevel] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("");
  const [monthlyInput, setMonthlyInput] = useState("");

  const [teacherGuide, setTeacherGuide] = useState(null);
  const [isReassigning, setIsReassigning] = useState(false);
  const [selectedNewTeacher, setSelectedNewTeacher] = useState("");

  // Cargar niveles al montar
  useEffect(() => {
    fetchLevels();
  }, [fetchLevels]);

  // Cargar grados al seleccionar nivel
  useEffect(() => {
    if (selectedSchoolLevel) {
      fetchGradesByLevel(selectedSchoolLevel);
    }
    setSelectedGrade("");
    setMonthlyInput("");
    setTeacherGuide(null);
    setIsReassigning(false);
    setSelectedNewTeacher("");
    setErrors(prev => ({ ...prev, monthly: "" }));
  }, [selectedSchoolLevel, fetchGradesByLevel]);

  // Cargar mensualidad y maestro guía al seleccionar grado
  useEffect(() => {
    if (selectedSchoolLevel && selectedGrade) {
      fetchMonthlyPayment(selectedSchoolLevel, selectedGrade).then((data) => {
        setMonthlyInput(data?.monthly_payment?.toString() || "");
      });

      fetchTeacherGuide(selectedSchoolLevel, selectedGrade).then((data) => {
        setTeacherGuide(data || null);
      });
    }
  }, [selectedSchoolLevel, selectedGrade, fetchMonthlyPayment, fetchTeacherGuide]);

  useEffect(() => {
    fetchActiveTeachers();
  }, [fetchActiveTeachers]);

  const handleMonthlyInputChange = (e) => {
    const value = e.target.value;
    
    // Permitir solo números
    const regex = /^[0-9]*$/;
    if (!regex.test(value) && value !== "") return;
    
    // No permitir solo ceros
    if (/^0+$/.test(value)) return;
    
    // Formatear el número
    const formattedValue = formatNumberInput(value);
    setMonthlyInput(formattedValue);
    
    // Validar en tiempo real
    if (formattedValue) {
      const numValue = Number(formattedValue);
      if (numValue < 750) {
        setErrors(prev => ({ ...prev, monthly: "El valor mínimo es 750" }));
      } else if (numValue > 3000) {
        setErrors(prev => ({ ...prev, monthly: "El valor máximo es 3000" }));
      } else {
        setErrors(prev => ({ ...prev, monthly: "" }));
      }
    } else {
      setErrors(prev => ({ ...prev, monthly: "" }));
    }
  };

  const validateMonthly = () => {
    if (!monthlyInput) {
      setErrors(prev => ({ ...prev, monthly: "La mensualidad es requerida" }));
      return false;
    }
    
    const numValue = Number(monthlyInput);
    if (numValue < 750 || numValue > 3000) {
      setErrors(prev => ({ 
        ...prev, 
        monthly: "La mensualidad debe estar entre 750 y 3000" 
      }));
      return false;
    }
    
    return true;
  };

  const handleSaveMonthly = async () => {
    if (!selectedSchoolLevel || !selectedGrade) {
      alert("Por favor seleccione nivel y grado");
      return;
    }

    if (!validateMonthly()) {
      return;
    }

    try {
      await updateMonthlyPayment(
        selectedSchoolLevel,
        selectedGrade,
        Number(monthlyInput)
      );
      showSuccess("Mensualidad actualizada correctamente.");
    } catch {
      alert("Error al actualizar mensualidad.");
    }
  };

  const handleReassignTeacher = async () => {
    if (!selectedNewTeacher) {
      alert("Selecciona un maestro");
      return;
    }
    
    const result = await updateTeacherGuide(
      selectedSchoolLevel,
      selectedGrade,
      selectedNewTeacher
    );
    
    if (result?.error) {
      alert("Error al reasignar maestro");
    } else {
      showSuccess("Maestro guía actualizado correctamente");
      const newData = await fetchTeacherGuide(selectedSchoolLevel, selectedGrade);
      setTeacherGuide(newData);
      setIsReassigning(false);
      setSelectedNewTeacher("");
    }
  };

  // -------------------------
  // ASIGNACIÓN DE CLASES
  // -------------------------
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedTeacherA, setSelectedTeacherA] = useState("");
  const [selectedClassX, setSelectedClassX] = useState("");
  const [selectedTeacherB, setSelectedTeacherB] = useState("");
  const [selectedClassY, setSelectedClassY] = useState("");

  // Cargar teacherClasses al montar
  useEffect(() => {
    fetchTeacherClasses();
  }, [fetchTeacherClasses]);

  const assignedClasses = Array.isArray(teacherClasses)
    ? teacherClasses.filter(tc => tc.teacherid)
    : [];

  useEffect(() => {
    fetchTeacherClasses();
    fetchActiveTeachers(); 
  }, [fetchTeacherClasses, fetchActiveTeachers]);

  useEffect(() => {
    fetchFreeClasses();
  }, [fetchFreeClasses]);

  return (
    <div className="settings-container">
      <h1>Ajustes</h1>

      {/* Mensaje de éxito */}
      {successMessage && (
        <div className="success-message">
          {successMessage}
        </div>
      )}

      {/* ---------------- Matrícula ---------------- */}
      <h2>Matrícula</h2>
      <div className="settings-card">
        <label>Nivel:</label>
        <select
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
        >
          <option value="">Seleccione un nivel</option>
          {availableLevels.map((lvl) => (
            <option key={lvl} value={lvl}>{lvl}</option>
          ))}
        </select>
      </div>

      {selectedLevel && (
        <div className="settings-form">
          <h3>Datos de Matrícula – {selectedLevel}</h3>
          
          <div className="form-group">
            <label>Precio de Matrícula:</label>
            <input 
              type="text" 
              name="tuition_fee" 
              value={formData.tuition_fee} 
              onChange={handleTuitionChange}
              inputMode="numeric"
              placeholder="Ej: 5000"
            />
            {errors.tuition_fee && <span className="error">{errors.tuition_fee}</span>}
          </div>
          
          <div className="form-group">
            <label>Mobiliario:</label>
            <input 
              type="text" 
              name="forniture" 
              value={formData.forniture} 
              onChange={handleTuitionChange}
              inputMode="numeric"
              placeholder="Ej: 200"
            />
            {errors.forniture && <span className="error">{errors.forniture}</span>}
          </div>
          
          <div className="form-group">
            <label>Tecnología:</label>
            <input 
              type="text" 
              name="technology" 
              value={formData.technology} 
              onChange={handleTuitionChange}
              inputMode="numeric"
              placeholder="Ej: 100"
            />
            {errors.technology && <span className="error">{errors.technology}</span>}
          </div>
          
          <div className="form-group">
            <label>Biblioteca:</label>
            <input 
              type="text" 
              name="library" 
              value={formData.library} 
              onChange={handleTuitionChange}
              inputMode="numeric"
              placeholder="Ej: 50"
            />
            {errors.library && <span className="error">{errors.library}</span>}
          </div>
          
          <div className="form-group">
            <label>Seguro Escolar:</label>
            <input 
              type="text" 
              name="school_ensurance" 
              value={formData.school_ensurance} 
              onChange={handleTuitionChange}
              inputMode="numeric"
              placeholder="Ej: 75"
            />
            {errors.school_ensurance && <span className="error">{errors.school_ensurance}</span>}
          </div>
          
          <div className="form-group checkbox-group">
            <label>Activo:</label>
            <input 
              type="checkbox" 
              name="status" 
              checked={formData.status} 
              onChange={handleTuitionChange} 
            />
          </div>
          
          <button className="save-btn" onClick={handleSaveTuition}>
            Guardar Cambios Matrícula
          </button>
        </div>
      )}

      {/* ---------------- Descuentos ---------------- */}
      <h2 style={{ marginTop: "40px" }}>Descuentos</h2>
      <div className="settings-card">
        <label>Tipo de Descuento:</label>
        <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
          <option value="">Seleccione un tipo</option>
          {discountTypes.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
      </div>
      {selectedType && (
        <div className="settings-form">
          <h3>Descuento – {selectedType}</h3>
          
          <div className="form-group">
            <label>Porcentaje:</label>
            <input 
              type="text" 
              value={percent} 
              onChange={handlePercentChange}
              inputMode="decimal"
              placeholder="0-100"
            />
            {errors.percent && <span className="error">{errors.percent}</span>}
          </div>
          
          <button className="save-btn" onClick={handleSaveDiscount}>
            Guardar Descuento
          </button>
        </div>
      )}

      {/* ---------------- Mensualidades y Maestro Guía ---------------- */}
      <h2 className="section-title">Mensualidades</h2>

      <div className="settings-card">
        <label>Nivel:</label>
        <select value={selectedSchoolLevel} onChange={(e) => setSelectedSchoolLevel(e.target.value)}>
          <option value="">Seleccione un Nivel</option>
          {levels.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
      </div>

      {grades.length > 0 && (
        <div className="settings-card">
          <label>Grado:</label>
          <select value={selectedGrade} onChange={(e) => setSelectedGrade(e.target.value)}>
            <option value="">Seleccione un grado</option>
            {grades.map((g) => (
              <option key={g.grade} value={g.grade}>
                {g.grade}
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedGrade && (
        <div className="settings-form">
          <h3 className="form-title">
            Configuración – {selectedSchoolLevel} / {selectedGrade}
          </h3>

          {/* Mensualidad */}
          <div className="form-group">
            <label>Mensualidad:</label>
            <input
              type="text"
              value={monthlyInput}
              onChange={handleMonthlyInputChange}
              inputMode="numeric"
              placeholder="750-3000"
              onBlur={() => {
                if (monthlyInput && (Number(monthlyInput) < 750 || Number(monthlyInput) > 3000)) {
                  setErrors(prev => ({ 
                    ...prev, 
                    monthly: "Debe estar entre 750 y 3000" 
                  }));
                }
              }}
            />
            {errors.monthly && <span className="error">{errors.monthly}</span>}
          </div>

          {/* Maestro Guía Actual */}
          <div className="form-group">
            <label>Maestro Guía Actual:</label>
            <div className="teacher-current">
              {teacherGuide ? (
                <span className="teacher-name">
                  {teacherGuide.first_name} {teacherGuide.last_name}
                </span>
              ) : (
                <span className="teacher-none">Sin maestro asignado</span>
              )}
            </div>
          </div>

          {/* Reasignación */}
          {!isReassigning ? (
            <div className="monthly-actions">
              <button className="btn-reassign" onClick={() => setIsReassigning(true)}>
                Reasignar Maestro Guía
              </button>
              <button className="btn-save" onClick={handleSaveMonthly}>
                Guardar Mensualidad
              </button>
            </div>
          ) : (
            <div className="reassign-section">
              <div className="form-group">
                <label>Nuevo Maestro Guía:</label>
                <select value={selectedNewTeacher} onChange={(e) => setSelectedNewTeacher(e.target.value)}>
                  <option value="">Seleccione un maestro</option>
                  {activeTeachers.map((t) => (
                    <option key={t.teacherid} value={t.teacherid}>
                      {t.first_name} {t.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="reassign-actions">
                <button className="btn-save" onClick={handleReassignTeacher}>
                  Guardar Reasignación
                </button>
                <button
                  className="btn-cancel"
                  onClick={() => {
                    setIsReassigning(false);
                    setSelectedNewTeacher("");
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* Botón de mensualidad cuando está reasignando */}
          {isReassigning && (
            <button className="btn-save monthly-save-bottom" onClick={handleSaveMonthly}>
              Guardar Mensualidad
            </button>
          )}
        </div>
      )}

      {/* ---------------- Asignación de Clases ---------------- */}
      <h2 className="section-title">Configuración de Asignación de Clases</h2>

      <div className="settings-card class-assignment">
        <div className="card-header">
          <h3>Clases Actuales y Maestros</h3>
        </div>

        <div className="class-list-container">
          <textarea
            className="class-list"
            value={teacherClasses
             .map(tc => 
                  `${tc.class_name.padEnd(28)}  |  ${(tc.first_name || "Sin maestro") + " " + (tc.last_name || "")}`.padEnd(60) +
                  `  |  ${tc.level} ${tc.grade}`
                )
              .join("\n")}
            readOnly
            rows={Math.max(teacherClasses.length, 5)}
          />
        </div>
      </div>

      {/* ---------------- Añadir Clases ---------------- */}
      <div className="settings-card">
        <h3>Añadir Clase a Algún Profesor</h3>
        
        <div className="form-group">
          <label>Clase Libre:</label>
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
            <option value="">Seleccione una clase</option>
            {freeClasses.map(tc => (
              <option key={tc.level_classesid} value={tc.level_classesid}>
                {tc.class_name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Maestro:</label>
          <select value={selectedTeacher} onChange={(e) => setSelectedTeacher(e.target.value)}>
            <option value="">Seleccione un maestro</option>
            {activeTeachers.map(t => (
              <option key={t.teacherid} value={t.teacherid}>
                {t.first_name} {t.last_name}
              </option>
            ))}
          </select>
        </div>

        <button
          className="save-btn"
          onClick={async () => {
            if (!selectedClass || !selectedTeacher) {
              alert("Seleccione clase y maestro");
              return;
            }
            
            const res = await assignTeacherClass(selectedTeacher, selectedClass);
            alert(res.message || "Clase asignada correctamente");
            fetchTeacherClasses();
            setSelectedClass("");
            setSelectedTeacher("");
          }}
        >
          Asignar Clase
        </button>
      </div>

      {/* ---------------- Intercambio de Clases ---------------- */}
      <div className="settings-card">
        <h3>Intercambio de Clases</h3>

        <div className="form-group">
          <label>Maestro A:</label>
          <select value={selectedTeacherA} onChange={(e) => setSelectedTeacherA(e.target.value)}>
            <option value="">Seleccione Maestro A</option>
            {activeTeachers.map(t => (
              <option key={t.teacherid} value={t.teacherid}>
                {t.first_name} {t.last_name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Clase de Maestro A:</label>
          <select value={selectedClassX} onChange={(e) => setSelectedClassX(e.target.value)}>
            <option value="">Seleccione Clase</option>
            {assignedClasses.filter(tc => tc.teacherid == selectedTeacherA).map(tc => (
              <option key={tc.level_classesid} value={tc.level_classesid}>{tc.class_name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Maestro B:</label>
          <select value={selectedTeacherB} onChange={(e) => setSelectedTeacherB(e.target.value)}>
            <option value="">Seleccione Maestro B</option>
            {activeTeachers.map(t => (
              <option key={t.teacherid} value={t.teacherid}>
                {t.first_name} {t.last_name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Clase de Maestro B:</label>
          <select value={selectedClassY} onChange={(e) => setSelectedClassY(e.target.value)}>
            <option value="">Seleccione Clase</option>
            {assignedClasses.filter(tc => tc.teacherid == selectedTeacherB).map(tc => (
              <option key={tc.level_classesid} value={tc.level_classesid}>{tc.class_name}</option>
            ))}
          </select>
        </div>

        <div className="exchange-actions">
          <button
            className="save-btn"
            onClick={async () => {
              if (!selectedTeacherA || !selectedClassX || !selectedTeacherB || !selectedClassY) {
                alert("Seleccione maestros y clases para el intercambio");
                return;
              }
              
              const res = await exchangeTeacherClasses(selectedTeacherA, selectedClassX, selectedTeacherB, selectedClassY);
              alert(res.message || "Intercambio realizado correctamente");
              fetchTeacherClasses();
              setSelectedTeacherA("");
              setSelectedClassX("");
              setSelectedTeacherB("");
              setSelectedClassY("");
            }}
          >
            Guardar Intercambio
          </button>
          <button
            className="btn-cancel"
            onClick={() => {
              setSelectedTeacherA("");
              setSelectedClassX("");
              setSelectedTeacherB("");
              setSelectedClassY("");
            }}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;