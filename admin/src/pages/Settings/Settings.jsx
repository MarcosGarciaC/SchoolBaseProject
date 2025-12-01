import React, { useState, useContext, useEffect } from "react";
import { SchoolContext } from "../../context/SchoolContext";
import axios from "axios";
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

    url, 
  } = useContext(SchoolContext);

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
        tuition_fee: data.tuition_fee,
        forniture: data.forniture,
        technology: data.technology,
        library: data.library,
        school_ensurance: data.school_ensurance,
        status: data.status,
      });
    }
  }, [tuitionByLevel]);

  const handleTuitionChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSaveTuition = async () => {
    if (!selectedLevel) return;
    try {
      await updateTuitionByLevel(selectedLevel, formData);
      alert("Datos de matrícula actualizados correctamente.");
    } catch {
      alert("Error al actualizar matrícula.");
    }
  };

  // -------------------------
  // DESCUENTOS
  // -------------------------
  const discountTypes = ["Hermanos", "Excelencia Académica", "Becado"];
  const [selectedType, setSelectedType] = useState("");
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (selectedType) fetchDiscountByType(selectedType);
  }, [selectedType, fetchDiscountByType]);

  useEffect(() => {
    if (discountByType && discountByType.length > 0) {
      setPercent(discountByType[0].percent);
    }
  }, [discountByType]);

  const handleSaveDiscount = async () => {
    if (!selectedType) return;
    try {
      await updateDiscountByType(selectedType, percent);
      alert("Descuento actualizado correctamente.");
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
  //const [teachers, setTeachers] = useState([]);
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
  }, [selectedSchoolLevel, fetchGradesByLevel]);

  // Cargar mensualidad y maestro guía al seleccionar grado
  useEffect(() => {
    if (selectedSchoolLevel && selectedGrade) {
      fetchMonthlyPayment(selectedSchoolLevel, selectedGrade).then((data) => {
        setMonthlyInput(data?.monthly_payment || "");
      });

      fetchTeacherGuide(selectedSchoolLevel, selectedGrade).then((data) => {
        setTeacherGuide(data || null);
      });
    }
  }, [selectedSchoolLevel, selectedGrade, fetchMonthlyPayment, fetchTeacherGuide]);

useEffect(() => {
  fetchActiveTeachers();
}, [fetchActiveTeachers]);


  const handleSaveMonthly = async () => {
    if (!selectedSchoolLevel || !selectedGrade) return;
    try {
      await updateMonthlyPayment(
        selectedSchoolLevel,
        selectedGrade,
        Number(monthlyInput)
      );
      alert("Mensualidad actualizada correctamente.");
    } catch {
      alert("Error al actualizar mensualidad.");
    }
  };

  const handleReassignTeacher = async () => {
    if (!selectedNewTeacher) return alert("Selecciona un maestro");
    const result = await updateTeacherGuide(
      selectedSchoolLevel,
      selectedGrade,
      selectedNewTeacher
    );
    if (result?.error) {
      alert("Error al reasignar maestro");
    } else {
      alert("Maestro guía actualizado correctamente");
      const newData = await fetchTeacherGuide(selectedSchoolLevel, selectedGrade);
      setTeacherGuide(newData);
      setIsReassigning(false);
      setSelectedNewTeacher("");
    }
  };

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

// Filtrar clases libres (sin teacherid) para el select de "añadir clase"
//const freeClasses = teacherClasses.filter(tc => !tc.teacherid);

// Para intercambio de clases, todas las clases con maestro asignado
useEffect(() => {
    fetchTeacherClasses();
    fetchActiveTeachers(); 
  }, [fetchTeacherClasses, fetchActiveTeachers]);

  // Calcular clases libres y asignadas de forma segura
  useEffect(() => {
  fetchFreeClasses();
}, [fetchFreeClasses]);

 
  return (
    <div className="settings-container">
      <h1>Ajustes</h1>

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
          <label>Precio de Matrícula:</label>
          <input type="number" name="tuition_fee" value={formData.tuition_fee} onChange={handleTuitionChange} />
          <label>Mobiliario:</label>
          <input type="number" name="forniture" value={formData.forniture} onChange={handleTuitionChange} />
          <label>Tecnología:</label>
          <input type="number" name="technology" value={formData.technology} onChange={handleTuitionChange} />
          <label>Biblioteca:</label>
          <input type="number" name="library" value={formData.library} onChange={handleTuitionChange} />
          <label>Seguro Escolar:</label>
          <input type="number" name="school_ensurance" value={formData.school_ensurance} onChange={handleTuitionChange} />
          <label>Activo:</label>
          <input type="checkbox" name="status" checked={formData.status} onChange={handleTuitionChange} />
          <button className="save-btn" onClick={handleSaveTuition}>Guardar Cambios Matrícula</button>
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
          <label>Porcentaje:</label>
          <input type="number" value={percent} onChange={(e) => setPercent(e.target.value)} />
          <button className="save-btn" onClick={handleSaveDiscount}>Guardar Descuento</button>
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
    <label>Mensualidad:</label>
    <input
      type="number"
      value={monthlyInput}
      onChange={(e) => setMonthlyInput(e.target.value)}
      
    />

    {/* Maestro Guía Actual */}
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
        <label>Nuevo Maestro Guía:</label>
        <select value={selectedNewTeacher} onChange={(e) => setSelectedNewTeacher(e.target.value)}>
          <option value="">Seleccione un maestro</option>
          {activeTeachers.map((t) => (
            <option key={t.teacherid} value={t.teacherid}>
              {t.first_name} {t.last_name}
            </option>
          ))}
        </select>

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
  <h3>Añadir Clase</h3>
  <label>Clase Libre:</label>
  <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
  <option value="">Seleccione una clase</option>
  {freeClasses.map(tc => (
    <option key={tc.level_classesid} value={tc.level_classesid}>
      {tc.class_name}
    </option>
  ))}
</select>

  <label>Maestro:</label>
  <select value={selectedTeacher} onChange={(e) => setSelectedTeacher(e.target.value)}>
    <option value="">Seleccione un maestro</option>
    {activeTeachers.map(t => (
      <option key={t.teacherid} value={t.teacherid}>
        {t.first_name} {t.last_name}
      </option>
    ))}
  </select>

  <button
    className="save-btn"
    onClick={async () => {
      if (!selectedClass || !selectedTeacher) return alert("Seleccione clase y maestro");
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

  <label>Maestro A:</label>
  <select value={selectedTeacherA} onChange={(e) => setSelectedTeacherA(e.target.value)}>
    <option value="">Seleccione Maestro A</option>
    {activeTeachers.map(t => (
      <option key={t.teacherid} value={t.teacherid}>
        {t.first_name} {t.last_name}
      </option>
    ))}
  </select>

  <label>Clase de Maestro A:</label>
  <select value={selectedClassX} onChange={(e) => setSelectedClassX(e.target.value)}>
    <option value="">Seleccione Clase</option>
    {assignedClasses.filter(tc => tc.teacherid == selectedTeacherA).map(tc => (
      <option key={tc.level_classesid} value={tc.level_classesid}>{tc.class_name}</option>
    ))}
  </select>

  <label>Maestro B:</label>
  <select value={selectedTeacherB} onChange={(e) => setSelectedTeacherB(e.target.value)}>
    <option value="">Seleccione Maestro B</option>
    {activeTeachers.map(t => (
      <option key={t.teacherid} value={t.teacherid}>
        {t.first_name} {t.last_name}
      </option>
    ))}
  </select>

  <label>Clase de Maestro B:</label>
  <select value={selectedClassY} onChange={(e) => setSelectedClassY(e.target.value)}>
    <option value="">Seleccione Clase</option>
    {assignedClasses.filter(tc => tc.teacherid == selectedTeacherB).map(tc => (
      <option key={tc.level_classesid} value={tc.level_classesid}>{tc.class_name}</option>
    ))}
  </select>

  <div className="exchange-actions">
    <button
      className="save-btn"
      onClick={async () => {
        if (!selectedTeacherA || !selectedClassX || !selectedTeacherB || !selectedClassY)
          return alert("Seleccione maestros y clases para el intercambio");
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
