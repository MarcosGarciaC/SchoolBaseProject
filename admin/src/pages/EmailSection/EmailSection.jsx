import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { SchoolContext } from '../../context/SchoolContext';
import './EmailSection.css';
//reparar aca para que se mande mensajes a los estudiantes 
const EmailSection = () => {
    const { teachers, fetchTeachers, tutors, fetchTutors, users, fetchUsers } = useContext(SchoolContext);

    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [hasLoaded, setHasLoaded] = useState(false);
    const [recipientType, setRecipientType] = useState("teacher"); 
    // teacher | tutor | user

    const [formData, setFormData] = useState({
        to: '',
        subject: '',
        body: '',
        sendToAll: false
    });

    const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

    // Email regex para validación
    const emailRegex = /\S+@\S+\.\S+/;

    // Cargar todos los datos
    useEffect(() => {
        const loadAllData = async () => {
            setLoading(true);
            setMessage({ type: "", text: "" });

            try {
                await Promise.all([fetchTeachers(), fetchTutors(), fetchUsers()]);
                setHasLoaded(true);
                  //console.log("USERS RECIBIDOS:", users);
            } catch (error) {
                setMessage({ type: "error", text: "Error cargando datos." });
            } finally {
                setLoading(false);
            }
        };

        loadAllData();
    }, []);

    // Active teachers only
    const activeTeachers = Array.isArray(teachers)
        ? teachers.filter(
            (t) =>
                t.status !== false &&
                t.email_address &&
                emailRegex.test(t.email_address) &&
                t.email_address.toLowerCase().endsWith("@gmail.com")
        )
        : [];

    // Tutors filtrados
    const allTutors = Array.isArray(tutors)
        ? tutors.filter(
            (t) =>
                t.email_address &&
                emailRegex.test(t.email_address) &&
                t.email_address.toLowerCase().endsWith("@gmail.com")
        )
        : [];

    // Users con estudiantes
    const usersWithStudent = Array.isArray(users)
        ? users.filter(
            (u) =>
                u.studentid &&               
                u.user_name &&
                emailRegex.test(u.user_name) &&
                u.user_name.toLowerCase().endsWith("@gmail.com")
        )
        : [];

    // List of emails based on recipient type
    const recipients = 
        recipientType === "teacher" ? activeTeachers :
        recipientType === "tutor" ? allTutors :
        recipientType === "user" ? usersWithStudent : [];

    // Mostrar mensajes informativos
    useEffect(() => {
        if (!hasLoaded) return;

        if (recipientType === "teacher" && activeTeachers.length === 0) {
            setMessage({
                type: "info",
                text: "No hay profesores activos registrados."
            });
        } else if (recipientType === "tutor" && allTutors.length === 0) {
            setMessage({
                type: "info",
                text: "No hay tutores registrados."
            });
       /* } else if (recipientType === "user" && usersWithStudent.length === 0) {
            setMessage({
                type: "info",
                text: "No hay usuarios con estudiantes registrados."
            });*/
        } else {
            setMessage({ type: "", text: "" });
        }
    }, [hasLoaded, recipientType, activeTeachers.length, allTutors.length, usersWithStudent.length]);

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

    // Obtener el nombre del tipo de destinatario para mostrar
    const getRecipientTypeName = () => {
        switch(recipientType) {
            case "teacher": return "profesores";
            case "tutor": return "tutores";
            case "user": return "usuarios con estudiantes";
            default: return "destinatarios";
        }
    };

    // Obtener el nombre individual del destinatario
    const getIndividualRecipientName = () => {
        switch(recipientType) {
            case "teacher": return "profesor";
            case "tutor": return "tutor";
            case "user": return "usuario";
            default: return "destinatario";
        }
    };

    // Obtener el campo de email según el tipo
    const getEmailField = (item) => {
        if (recipientType === "user") {
            return item.user_name; // Para usuarios, el email está en user_name
        }
        return item.email_address; // Para teachers y tutors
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

                {/* -------- SELECT DESTINATION TYPE (Teacher / Tutor / User) -------- */}
                <div className="form-group">
                    <label>Enviar correo a:</label>
                    <select
                        value={recipientType}
                        onChange={handleRecipientTypeChange}
                        disabled={loading}
                    >
                        <option value="teacher">Profesores</option>
                        <option value="tutor">Tutores</option>
                        <option value="user">Estudiantes</option>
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
                            Enviar a todos los {getRecipientTypeName()}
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
                                Seleccionar {getIndividualRecipientName()}...
                            </option>

                            {recipients.map((p) => (
                                <option key={p.teacherid || p.tutorid || p.userid} value={getEmailField(p)}>
                                    {p.first_name} {p.last_name} - {getEmailField(p)}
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
                    <strong>📧 Enviando a todos los {getRecipientTypeName()}</strong>
                    <p>Total: {recipients.length}</p>
                </div>
            )}
        </div>
    );
};

export default EmailSection;