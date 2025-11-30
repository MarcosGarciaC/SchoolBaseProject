import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { SchoolContext } from '../../context/SchoolContext';
import './EmailSection.css';

const EmailSection = () => {
    const { teachers, fetchTeachers, tutors, fetchTutors } = useContext(SchoolContext);

    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [hasLoaded, setHasLoaded] = useState(false);
    const [recipientType, setRecipientType] = useState("teacher"); 
    // teacher | tutor

    const [formData, setFormData] = useState({
        to: '',
        subject: '',
        body: '',
        sendToAll: false
    });

    const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

    // Load teachers
    useEffect(() => {
        loadTeachers();
    }, []);

    const loadTeachers = async () => {
        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            await fetchTeachers();
            setHasLoaded(true);
           /* if (teachers.length === 0) {
                setMessage({
                    type: "info",
                    text: "No hay profesores activos registrados."
                });
            }*/
        } catch (error) {
            setMessage({ type: "error", text: "Error cargando profesores." });
        } finally {
            setLoading(false);
        }
    };

    // Load tutors
    useEffect(() => {
        loadTutors();
    }, []);

    const loadTutors = async () => {
        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            await fetchTutors();

           /* if (tutors.length === 0) {
                setMessage({
                    type: "info",
                    text: "No hay tutores registrados."
                });
            }*/
        } catch (error) {
            setMessage({ type: "error", text: "Error cargando tutores." });
        } finally {
            setLoading(false);
        }
    };

   

    // Active teachers only (same logic)
    const activeTeachers = Array.isArray(teachers)
        ? teachers.filter((t) => t.status !== false)
        : [];

    // Tutors (no filter needed)
    const emailRegex = /\S+@\S+\.\S+/;

    const allTutors = Array.isArray(tutors)
        ? tutors.filter(
            (t) =>
                t.email_address &&
                emailRegex.test(t.email_address) &&
                t.email_address.toLowerCase().endsWith("@gmail.com")
        )
    : [];
    useEffect(() => {
    if (hasLoaded && recipientType === "tutor" && allTutors.length === 0) {
        setMessage({
            type: "info",
            text: "No hay tutores registrados."
        });
    }
}, [hasLoaded, recipientType, allTutors.length]);


    // List of emails based on recipient type
    const recipients = recipientType === "teacher" ? activeTeachers : allTutors;

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));

        if (message.text) {
            setMessage({ type: "", text: "" });
        }
    };

    const handleRecipientTypeChange = (e) => {
        setRecipientType(e.target.value);
        setFormData({
            ...formData,
            to: "",
            sendToAll: false,
        });
        setMessage({ type: "", text: "" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.subject.trim() || !formData.body.trim()) {
            setMessage({ type: "error", text: "El asunto y mensaje son obligatorios." });
            return;
        }

        if (!formData.sendToAll && !formData.to) {
            setMessage({
                type: "error",
                text: "Debe seleccionar un destinatario o marcar 'Enviar a todos'.",
            });
            return;
        }

        setSending(true);
        setMessage({ type: "", text: "" });

        try {
            const payload = {
                subject: formData.subject,
                body: formData.body,
                sendToAll: formData.sendToAll,
                to: formData.sendToAll ? "" : formData.to,
                type: recipientType, 
            };

            const response = await axios.post(`${url}/api/email/send`, payload);

            setMessage({ type: "success", text: response.data.message });

            setFormData({
                to: "",
                subject: "",
                body: "",
                sendToAll: false,
            });
        } catch (error) {
            const errorMessage =
                error.response?.data?.error ||
                error.response?.data?.detail ||
                "Error al enviar el correo.";

            setMessage({ type: "error", text: errorMessage });
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="email-section">
            <div className="email-header">
                <h1>Sistema de Correos</h1>
                <p>Envía mensajes a Profesores, Tutores, Padres o Estudiantes.</p>
            </div>

            {message.text && (
                <div className={`message ${message.type}`}>{message.text}</div>
            )}

            <form onSubmit={handleSubmit} className="email-form">

                {/* -------- SELECT DESTINATION TYPE (Teacher / Tutor) -------- */}
                <div className="form-group">
                    <label>Enviar correo a:</label>
                    <select
                        value={recipientType}
                        onChange={handleRecipientTypeChange}
                        disabled={loading}
                    >
                        <option value="teacher">Profesores Activos</option>
                        <option value="tutor">Tutores</option>
                    </select>
                </div>

                {/* -------- SEND TO ALL -------- */}
                <div className="form-group">
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            name="sendToAll"
                            checked={formData.sendToAll}
                            onChange={handleInputChange}
                            disabled={recipients.length === 0}
                        />
                        <span>
                            Enviar a todos los {recipientType === "teacher" ? "profesores" : "tutores"}
                        </span>
                    </label>
                </div>

                {/* -------- SELECT INDIVIDUAL RECIPIENT -------- */}
                {!formData.sendToAll && (
                    <div className="form-group">
                        <label>Destinatario:</label>
                        <select
                            name="to"
                            value={formData.to}
                            onChange={handleInputChange}
                            required={!formData.sendToAll}
                            disabled={loading || recipients.length === 0}
                        >
                            <option value="">
                                Seleccionar {recipientType === "teacher" ? "profesor" : "tutor"}...
                            </option>

                            {recipients.map((p) => (
                                <option key={p.teacherid || p.tutorid} value={p.email_address}>
                                    {p.first_name} {p.last_name} - {p.email_address}
                                </option>
                            ))}
                        </select>

                        {!loading && recipients.length === 0 && (
                            <small style={{ color: "#e74c3c" }}>
                                No hay destinatarios disponibles.
                            </small>
                        )}
                    </div>
                )}

                {/* -------- SUBJECT -------- */}
                <div className="form-group">
                    <label>Asunto:</label>
                    <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        required
                    />
                </div>

                {/* -------- BODY -------- */}
                <div className="form-group">
                    <label>Mensaje:</label>
                    <textarea
                        name="body"
                        value={formData.body}
                        onChange={handleInputChange}
                        rows="8"
                        required
                    ></textarea>
                </div>

                {/* -------- SUBMIT BUTTON -------- */}
                <button
                    type="submit"
                    disabled={sending || recipients.length === 0}
                    className="send-button"
                >
                    {sending ? "Enviando..." : "Enviar correo"}
                </button>
            </form>

            {/* INFO BOX */}
            {formData.sendToAll && recipients.length > 0 && (
                <div className="info-box-email">
                    <strong>📧 Enviando a todos los {recipientType === "teacher" ? "profesores activos" : "tutores"}</strong>
                    <p>Total: {recipients.length}</p>
                </div>
            )}
        </div>
    );
};

export default EmailSection;
