import React, { useState, useContext, useEffect } from "react";
import { SchoolContext } from "../../context/SchoolContext";
import "./Settings.css";

const Settings = () => {
  const {
    // ---- Tuition ----
    fetchTuitionByLevel,
    updateTuitionByLevel,
    tuitionByLevel,

    // ---- Discounts ----
    fetchDiscountByType,
    updateDiscountByType,
    discountByType,

    // ---- Levels → Grades → Monthly Payment ----
    levels,
    grades,
    monthlyPayment,
    fetchLevels,
    fetchGradesByLevel,
    fetchMonthlyPayment,
    updateMonthlyPayment,
  } = useContext(SchoolContext);

  // ------------------------- //
  //       SECTION 1: TUITION
  // ------------------------- //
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

  // Load tuition when level changes
  useEffect(() => {
    if (selectedLevel) fetchTuitionByLevel(selectedLevel);
  }, [selectedLevel, fetchTuitionByLevel]);

  // Set tuition form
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

  // ---------------------------- //
  //       SECTION 2: DISCOUNTS
  // ---------------------------- //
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

  // ------------------------------------------ //
  // SECTION 3: LEVELS → GRADES → MONTHLY PAYMENT
  // ------------------------------------------ //

  const [selectedSchoolLevel, setSelectedSchoolLevel] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("");
  const [monthlyInput, setMonthlyInput] = useState("");

  // Load levels on mount
  useEffect(() => {
    fetchLevels();
  }, [fetchLevels]);

  // When selecting school level → load grades
  useEffect(() => {
    if (selectedSchoolLevel) {
      fetchGradesByLevel(selectedSchoolLevel);
      setSelectedGrade("");
      setMonthlyInput("");
    }
  }, [selectedSchoolLevel, fetchGradesByLevel]);

  // Load monthly payment when selecting a grade
  useEffect(() => {
    if (selectedSchoolLevel && selectedGrade) {
      fetchMonthlyPayment(selectedSchoolLevel, selectedGrade).then((data) => {
        setMonthlyInput(data?.monthly_payment || "");
      });
    }
  }, [selectedSchoolLevel, selectedGrade, fetchMonthlyPayment]);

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


  return (
    <div className="settings-container">
      <h1>Ajustes</h1>

    
      <h2>Matrícula</h2>

      <div className="settings-card">
        <label>Nivel:</label>
        <select
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
        >
          <option value="">Seleccione un nivel</option>
          {availableLevels.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
      </div>

      {selectedLevel && (
        <div className="settings-form">
          <h3>Datos de Matrícula – {selectedLevel}</h3>

          <label>Precio de Matrícula:</label>
          <input
            type="number"
            name="tuition_fee"
            value={formData.tuition_fee}
            onChange={handleTuitionChange}
          />

          <label>Mobiliario:</label>
          <input
            type="number"
            name="forniture"
            value={formData.forniture}
            onChange={handleTuitionChange}
          />

          <label>Tecnología:</label>
          <input
            type="number"
            name="technology"
            value={formData.technology}
            onChange={handleTuitionChange}
          />

          <label>Biblioteca:</label>
          <input
            type="number"
            name="library"
            value={formData.library}
            onChange={handleTuitionChange}
          />

          <label>Seguro Escolar:</label>
          <input
            type="number"
            name="school_ensurance"
            value={formData.school_ensurance}
            onChange={handleTuitionChange}
          />

          <label>Activo:</label>
          <input
            type="checkbox"
            name="status"
            checked={formData.status}
            onChange={handleTuitionChange}
          />

          <button className="save-btn" onClick={handleSaveTuition}>
            Guardar Cambios Matrícula
          </button>
        </div>
      )}


      <h2 style={{ marginTop: "40px" }}>Descuentos</h2>

      <div className="settings-card">
        <label>Tipo de Descuento:</label>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
        >
          <option value="">Seleccione un tipo</option>
          {discountTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {selectedType && (
        <div className="settings-form">
          <h3>Descuento – {selectedType}</h3>

          <label>Porcentaje:</label>
          <input
            type="number"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
          />

          <button className="save-btn" onClick={handleSaveDiscount}>
            Guardar Descuento
          </button>
        </div>
      )}

     
      <h2 style={{ marginTop: "40px" }}>Mensualidades</h2>

      <div className="settings-card">
        <label>Nivel:</label>
        <select
          value={selectedSchoolLevel}
          onChange={(e) => setSelectedSchoolLevel(e.target.value)}
        >
          <option value="">Seleccione un Nivel</option>
          {levels.map((lvl) => (
            <option key={lvl.level} value={lvl.level}>
              {lvl.level}
            </option>
          ))}
        </select>
      </div>

      {grades.length > 0 && (
        <div className="settings-card">
          <label>Grado:</label>
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
          >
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
          <h3>
            Mensualidad – {selectedSchoolLevel} / {selectedGrade}
          </h3>

          <label>Mensualidad:</label>
          <input
            type="number"
            value={monthlyInput}
            onChange={(e) => setMonthlyInput(e.target.value)}
          />

          <button className="save-btn" onClick={handleSaveMonthly}>
            Guardar Mensualidad
          </button>
        </div>
      )}
    </div>
  );
};

export default Settings;
