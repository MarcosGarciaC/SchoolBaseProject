import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { SchoolContext } from '../../context/SchoolContext';
import './EmailSection.css';

const EmailSection = () => {
    const { teachers, fetchTeachers } = useContext(SchoolContext);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Form data
    const [formData, setFormData] = useState({
        to: '',
        subject: '',
        body: '',
        sendToAll: false
    });

    const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

    useEffect(() => {
        fetchTeachersData();
    }, []);

    const fetchTeachersData = async () => {
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            await fetchTeachers();
            
            if (teachers.length === 0) {
                setMessage({ 
                    type: 'info', 
                    text: 'No hay profesores activos registrados en el sistema.' 
                });
            }
        } catch (error) {
            console.error('Error fetching teachers:', error);
            setMessage({ 
                type: 'error', 
                text: 'Error al cargar la lista de profesores.' 
            });
        } finally {
            setLoading(false);
        }
    };

    // Filtrar solo profesores activos (misma lógica que el componente Teachers)
    const activeTeachers = Array.isArray(teachers) 
        ? teachers.filter(teacher => teacher.status !== false)
        : [];

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        
        // Limpiar mensajes cuando el usuario empiece a escribir
        if (message.text) {
            setMessage({ type: '', text: '' });
        }
    };

    const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.subject.trim() || !formData.body.trim()) {
        setMessage({ type: 'error', text: 'El asunto y el mensaje son obligatorios.' });
        return;
    }

    if (!formData.sendToAll && !formData.to) {
        setMessage({ type: 'error', text: 'Debe seleccionar un destinatario o marcar "Enviar a todos".' });
        return;
    }

    setSending(true);
    setMessage({ type: '', text: '' });

    try {
        // Preparar datos para enviar
        const payload = {
            subject: formData.subject,
            body: formData.body,
            sendToAll: formData.sendToAll,
            to: formData.sendToAll ? '' : formData.to // Cuando es sendToAll, no enviamos 'to'
        };

        console.log('Enviando payload:', payload);

        const response = await axios.post(`${url}/api/email/send`, payload);
        
        setMessage({ 
            type: 'success', 
            text: response.data.message 
        });
        
        // Reset form
        setFormData({
            to: '',
            subject: '',
            body: '',
            sendToAll: false
        });
    } catch (error) {
        console.error('Error sending email:', error);
        const errorMessage = error.response?.data?.error || 
                           error.response?.data?.detail || 
                           'Error al enviar el correo.';
        setMessage({ 
            type: 'error', 
            text: errorMessage 
        });
    } finally {
        setSending(false);
    }
};

    const getTeacherName = (email) => {
        const teacher = activeTeachers.find(t => t.email_address === email);
        return teacher ? `${teacher.first_name} ${teacher.last_name}` : email;
    };

    return (
        <div className="email-section">
            <div className="email-header">
                <h1>Sistema de Correos</h1>
                <p>Envía mensajes a los profesores activos del colegio</p>
            </div>

            {message.text && (
                <div className={`message ${message.type}`}>
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="email-form">
                <div className="form-group">
                    <label htmlFor="sendToAll" className="checkbox-label">
                        <input
                            type="checkbox"
                            id="sendToAll"
                            name="sendToAll"
                            checked={formData.sendToAll}
                            onChange={handleInputChange}
                            disabled={activeTeachers.length === 0}
                        />
                        <span>Enviar a todos los profesores activos</span>
                    </label>
                </div>

                {!formData.sendToAll && (
                    <div className="form-group">
                        <label htmlFor="to">Destinatario:</label>
                        <select
                            id="to"
                            name="to"
                            value={formData.to}
                            onChange={handleInputChange}
                            required={!formData.sendToAll}
                            disabled={loading || activeTeachers.length === 0}
                        >
                            <option value="">Seleccionar profesor activo...</option>
                            {activeTeachers.map(teacher => (
                                <option key={teacher.teacherid} value={teacher.email_address}>
                                    {teacher.first_name} {teacher.last_name} - {teacher.email_address}
                                </option>
                            ))}
                        </select>
                        {loading && <small>Cargando profesores activos...</small>}
                        {!loading && activeTeachers.length === 0 && (
                            <small style={{ color: '#e74c3c' }}>
                                No hay profesores activos disponibles.
                            </small>
                        )}
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="subject">Asunto:</label>
                    <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        required
                        placeholder="Asunto del mensaje..."
                        disabled={activeTeachers.length === 0}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="body">Mensaje:</label>
                    <textarea
                        id="body"
                        name="body"
                        value={formData.body}
                        onChange={handleInputChange}
                        required
                        rows="8"
                        placeholder="Escribe tu mensaje aquí..."
                        disabled={activeTeachers.length === 0}
                    />
                </div>

                <button 
                    type="submit" 
                    className="send-button"
                    disabled={sending || activeTeachers.length === 0}
                >
                    {sending ? 'Enviando...' : 'Enviar Correo'}
                    {activeTeachers.length === 0 && ' (No hay destinatarios)'}
                </button>
            </form>

            {formData.sendToAll && activeTeachers.length > 0 && (
                <div className="info-box-email">
                    <strong>📧 Enviando a todos los profesores activos</strong>
                    <p>Este mensaje será enviado a los {activeTeachers.length} profesores activos registrados en el sistema.</p>
                </div>
            )}

            {!formData.sendToAll && formData.to && (
                <div className="info-box-email">
                    <strong>👤 Enviando a profesor específico</strong>
                    <p>Destinatario: {getTeacherName(formData.to)}</p>
                </div>
            )}
        </div>
    );
};

export default EmailSection;