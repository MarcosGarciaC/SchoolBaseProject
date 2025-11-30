import React, { useState, useContext, useEffect } from "react";
import { SchoolContext } from "../../context/SchoolContext";
import "./Settings.css";

const Settings = () => {
  const {
    fetchTuitionByLevel,
    updateTuitionByLevel,
    tuitionByLevel,
    fetchDiscountByType,
    updateDiscountByType,
    discountByType,
  } = useContext(SchoolContext);

  // niveles disponibles
  const levels = ["Preescolar", "Primaria", "Secundaria"];

  // tipos de descuento disponibles
  const discountTypes = ["Hermanos", "Excelencia Académica", "Becado"];

  // estados matricula
  const [selectedLevel, setSelectedLevel] = useState("");
  const [formData, setFormData] = useState({
    tuition_fee: "",
    forniture: "",
    technology: "",
    library: "",
    school_ensurance: "",
    status: true,
  });

  // estados descuentos
  const [selectedType, setSelectedType] = useState("");
  const [percent, setPercent] = useState(0);

  // cargar info de matricula al seleccionar nivel
  useEffect(() => {
    if (selectedLevel) {
      fetchTuitionByLevel(selectedLevel);
    }
  }, [selectedLevel, fetchTuitionByLevel]);

  // llenar los inputs de matricula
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

  // cargar descuento al seleccionar type
  useEffect(() => {
    if (selectedType) {
      fetchDiscountByType(selectedType);
    }
  }, [selectedType, fetchDiscountByType]);

  // llenar input descuento
  useEffect(() => {
    if (discountByType && discountByType.length > 0) {
      setPercent(discountByType[0].percent);
    }
  }, [discountByType]);

  // manejar cambios de inputs matricula
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // guardar matricula
  const handleSaveTuition = async () => {
    if (!selectedLevel) return;
    try {
      await updateTuitionByLevel(selectedLevel, formData);
      alert("Datos de matrícula actualizados correctamente.");
    } catch (err) {
      alert("Error al actualizar matrícula.");
    }
  };

  // guardar descuento
  const handleSaveDiscount = async () => {
    if (!selectedType) return;
    try {
      await updateDiscountByType(selectedType, percent);
      alert("Descuento actualizado correctamente.");
    } catch (err) {
      alert("Error al actualizar descuento.");
    }
  };

  return (
    <div className="settings-container">
      <h1>Ajustes</h1>

      {/* --- Matricula --- */}
      <div className="settings-card">
        <label>Nivel:</label>
        <select
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
        >
          <option value="">Seleccione un nivel</option>
          {levels.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
      </div>

      {selectedLevel && (
        <div className="settings-form">
          <h2>Datos de Matrícula – {selectedLevel}</h2>

          <label>Precio de Matrícula:</label>
          <input
            type="number"
            name="tuition_fee"
            value={formData.tuition_fee}
            onChange={handleChange}
          />

          <label>Mobiliario:</label>
          <input
            type="number"
            name="forniture"
            value={formData.forniture}
            onChange={handleChange}
          />

          <label>Tecnología:</label>
          <input
            type="number"
            name="technology"
            value={formData.technology}
            onChange={handleChange}
          />

          <label>Biblioteca:</label>
          <input
            type="number"
            name="library"
            value={formData.library}
            onChange={handleChange}
          />

          <label>Seguro Escolar:</label>
          <input
            type="number"
            name="school_ensurance"
            value={formData.school_ensurance}
            onChange={handleChange}
          />

          <label>Activo:</label>
          <input
            type="checkbox"
            name="status"
            checked={formData.status}
            onChange={handleChange}
          />

          <button className="save-btn" onClick={handleSaveTuition}>
            Guardar Cambios Matrícula
          </button>
        </div>
      )}

      {/* --- Descuentos --- */}
      <div className="settings-card" style={{ marginTop: "30px" }}>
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
          <h2>Descuento – {selectedType}</h2>

          <label>Porcentaje:</label>
          <input
            type="number"
            name="percent"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
          />

          <button className="save-btn" onClick={handleSaveDiscount}>
            Guardar Descuento
          </button>
        </div>
      )}
    </div>
  );
};


export default Settings;
