import React, { useEffect, useContext, useState } from 'react';
import './StudentDashboard.css';
import { SchoolContext } from '../../context/SchoolContext.jsx';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { GrRobot } from "react-icons/gr"; 

const StudentDashboard = () => {
  const { studentClasses, fetchStudentClasses, guiderTeacher, fetchGuiderTeacher } = useContext(SchoolContext);
  const STUDENT_ID = localStorage.getItem('studentID');
  const [classNotes, setClassNotes] = useState({});
  const [classStats, setClassStats] = useState({});
  const apiUrl = import.meta.env.VITE_LOCAL_HOST_API_URL;
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem('student_id', String(STUDENT_ID));
    fetchStudentClasses(STUDENT_ID);
  }, []);

  useEffect(() => {
    if (studentClasses?.school_levelid) {
      localStorage.setItem('school_level', studentClasses.school_levelid);
      fetchGuiderTeacher(studentClasses.school_levelid);
    }
  }, [studentClasses]);

  useEffect(() => {
    if (!studentClasses || !studentClasses.classes) return;
    const studentId = STUDENT_ID;
    const classes = studentClasses.classes;

    const fetchForClass = async (className) => {
      try {
        const endpoint = `${apiUrl}/api/grade-classes/student/${studentId}/latest?className=${encodeURIComponent(String(className).trim())}`;
        const res = await axios.get(endpoint);
        const payload = res.data || {};

        const grades = Array.isArray(payload.grades)
          ? payload.grades
          : Array.isArray(payload)
            ? payload
            : payload.data?.grades || [];

        if (!grades || !grades.length) {
          return {
            className,
            note: 'N/A',
            finalAverage: 0,
            partialsCount: 0,
            partials: []
          };
        }

        const partialsMap = {};
        
        grades.forEach((grade) => {
          const gradeValue = grade.grade || grade.note || grade.value || grade.score;
          const evaluativeCut = grade.evaluative_cut || grade.evaluativeCut || grade.partial || 'Sin parcial';
          
          if (gradeValue != null && !isNaN(Number(gradeValue))) {
            const numGrade = Number(gradeValue);
            
            if (!partialsMap[evaluativeCut]) {
              partialsMap[evaluativeCut] = {
                sum: numGrade,
                count: 1,
                grades: [numGrade]
              };
            } else {
              partialsMap[evaluativeCut].sum += numGrade;
              partialsMap[evaluativeCut].count++;
              partialsMap[evaluativeCut].grades.push(numGrade);
            }
          }
        });

        const partials = [];
        Object.entries(partialsMap).forEach(([partialName, data]) => {
          partials.push({
            name: partialName,
            sum: data.sum,
            count: data.count,
            grades: data.grades
          });
        });

        let classAverage = 0;
        
        if (partials.length > 0) {
          const sumOfAllPartials = partials.reduce((total, partial) => total + partial.sum, 0);
          classAverage = sumOfAllPartials / partials.length;
        }

        const formattedAverage = classAverage > 0 ? `${classAverage.toFixed(1)}%` : 'N/A';

        return {
          className,
          note: formattedAverage,
          finalAverage: classAverage,
          partialsCount: partials.length,
          partials: partials
        };

      } catch (err) {
        return {
          className,
          note: 'N/A',
          finalAverage: 0,
          partialsCount: 0,
          partials: []
        };
      }
    };

    Promise.all(classes.map((c) => fetchForClass(c.class_name))).then((results) => {
      const notesMap = {};
      const statsMap = {};
      
      results.forEach((r) => {
        if (r) {
          notesMap[r.className] = r.note;
          statsMap[r.className] = {
            average: r.finalAverage,
            partialsCount: r.partialsCount,
            partials: r.partials
          };
        }
      });
      
      setClassNotes(notesMap);
      setClassStats(statsMap);
    });
  }, [studentClasses]);

  const filteredClasses = studentClasses?.classes
    ? studentClasses.classes.filter(c =>
        c.class_name.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  const calculateGeneralAverage = () => {
    const stats = Object.values(classStats);
    const validClasses = stats.filter(s => s.average > 0);
    
    if (validClasses.length === 0) return '—';
    
    const sumAverages = validClasses.reduce((sum, stat) => sum + stat.average, 0);
    const generalAverage = sumAverages / validClasses.length;
    
    return `${generalAverage.toFixed(1)}%`;
  };

  const getAverageDetails = () => {
    const stats = Object.entries(classStats);
    const validStats = stats.filter(([className, stat]) => stat.average > 0);
    
    if (validStats.length === 0) {
      return {
        classCount: studentClasses?.classes?.length || 0,
        maxClass: null,
        minClass: null
      };
    }
    
    let maxClass = validStats[0];
    let minClass = validStats[0];
    
    validStats.forEach(([className, stat]) => {
      if (stat.average > maxClass[1].average) {
        maxClass = [className, stat];
      }
      if (stat.average < minClass[1].average) {
        minClass = [className, stat];
      }
    });
    
    return {
      classCount: validStats.length,
      maxClass,
      minClass
    };
  };

  if (!studentClasses) {
    return <div className="loading-spinner"></div>;
  }

  const averageDetails = getAverageDetails();

  return (
    <div>
      <div className="dashboard">
        <div className="guider-info general-info">
          <div className="page-title">
            <h2>MAESTRO GUÍA</h2>
          </div>

          {guiderTeacher ? (
            <div className="guider-details">
              <div className="details">
                <p><strong>Nombre:</strong> {guiderTeacher.fullName || 'N/A'}</p>
                <p><strong>Teléfono:</strong> {guiderTeacher.phoneNumber || 'N/A'}</p>
                <p><strong>Correo:</strong> {guiderTeacher.email || 'N/A'}</p>
              </div>
            </div>
          ) : (
            <p className="no-guider">No hay maestro guía asignado</p>
          )}
        </div>

        <div className="classes-dashboard">
          
          <div className="search-wrapper">
            <input 
              className="search-box" 
              placeholder="Busca una clase"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-search" viewBox="0 0 16 16">
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
            </svg>
          </div>

          <div className="classes-list">
            {filteredClasses.map((classItem) => (
              <div key={classItem.class_id} className="class-card">
                <div className="circle-gradient-wrapper">
                  <div className="circle-gradient"></div>
                  <p className="p-signatures">{classNotes[classItem.class_name] || '—'}</p>
                </div>
                <div className="classes-data">
                  <p className="p-name">{classItem.class_name}</p>
                  <Link to="/assignments" state={{ className: classItem.class_name }}>
                    Ver detalles de notas
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="avg-grade">
          <h2>Promedio Actual</h2>
          <div className="avg-grade__note">
            <h1>
              {calculateGeneralAverage()}
            </h1>
          </div>

          <div className="avg-grade__details">
            <p><strong>Número de clases:</strong> {averageDetails.classCount}</p>
            {averageDetails.maxClass ? (
              <>
                <p>
                  <strong>Clase con mayor nota:</strong> {averageDetails.maxClass[0]} ({averageDetails.maxClass[1].average.toFixed(1)}%)
                </p>
                <p>
                  <strong>Clase con menor nota:</strong> {averageDetails.minClass[0]} ({averageDetails.minClass[1].average.toFixed(1)}%)
                </p>
              </>
            ) : (
              <>
                <p><strong>Clase con mayor nota:</strong> —</p>
                <p><strong>Clase con menor nota:</strong> —</p>
              </>
            )}
          </div>
        </div>
      </div>
      <ChatBot />
    </div>
  );
};

function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const apiUrl = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const toggleChat = () => setOpen(!open);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setInput("");

    try {
      const res = await axios.post(`${apiUrl}/api/ia/chat`, {
        message: userMessage,
      });

      setMessages((prev) => [
        ...prev,
        { sender: "assistant", text: res.data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "assistant", text: "El Asistente no esta disponible por favor espera unos minutos." },
      ]);
    }
  };

  return (
    <>
      <button className="ia-floating-btn" onClick={toggleChat}>
        <GrRobot size={28} color="#ffffff" />
      </button>

      {open && (
        <div className="ia-chat-window"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
        >
          <div className="ia-chat-header">
            <strong>Asistente virtual </strong>
            <button className="ia-close-btn" onClick={toggleChat}>×</button>
          </div>

          <div className="ia-chat-body">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`ia-message ${
                  msg.sender === "user" ? "user" : "assistant"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          <div className="ia-chat-input">
            <input
              type="text"
              placeholder="Escribe algo..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage}>Enviar</button>
          </div>
        </div>
      )}
    </>
  );
}

export default StudentDashboard;