import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';
import { AuthContext } from '../../context/AuthContext.jsx';
import { IoEyeSharp } from "react-icons/io5";
import { FaEyeSlash } from "react-icons/fa";

const LoginPage = ({ onLoginSuccess }) => {
  const { login } = useContext(AuthContext);
  const [user_name, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!user_name.trim() || !password.trim()) {
      alert('Por favor, completa todos los campos');
      return;
    }

    setIsLoading(true);

    try {
      const result = await login(user_name, password, 'student');

      if (result.success) {
        console.log('Login exitoso:', result.user);
        
        // Guardar información relevante en localStorage
        localStorage.setItem('isLoggedIn', 'true');
        
        // Guardar studentID si está disponible (ahora está en result.user.studentid)
        if (result.user.studentid) {
          localStorage.setItem('studentID', result.user.studentid);
        }
        
        // Guardar información del tutor si existe
        if (result.user.tutor) {
          localStorage.setItem('tutorInfo', JSON.stringify(result.user.tutor));
        }

        if (onLoginSuccess) {
          onLoginSuccess();
        }
        
        // Redirigir al dashboard o página principal
        navigate('/dashboard'); // Cambia esta ruta según tu aplicación
      } else {
        alert(result.error || 'Credenciales incorrectas');
      }
    } catch (error) {
      console.error('Error en login:', error);
      alert('Error de conexión. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-form-section">
            <form className="login-form" onSubmit={handleLogin}>
              <div className="form-header">
                <h2>Iniciar Sesión - Estudiante</h2>
                <p>Ingresa tus credenciales para acceder al sistema</p>
              </div>

              <div className="input-group">
                <div className="input-container">
                  <input
                    type="text"
                    placeholder=" "
                    value={user_name}
                    onChange={(e) => setUserName(e.target.value)}
                    required
                    disabled={isLoading}
                    autoComplete="username"
                  />
                  <label>Nombre de usuario</label>
                  <span className="input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z" fill="currentColor"/>
                    </svg>
                  </span>
                </div>

                <div className="input-container">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder=" "
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    autoComplete="current-password"
                  />
                  <label>Contraseña</label>

                  <span
                    className="input-icon password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ cursor: "pointer" }}
                    role="button"
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    tabIndex="0"
                  >
                    {showPassword ? <IoEyeSharp size={20} /> : <FaEyeSlash size={20} />}
                  </span>
                </div>
              </div> 

              <button 
                type="submit" 
                className={`login-button ${isLoading ? 'loading' : ''}`}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="spinner"></div>
                    Iniciando sesión...
                  </>
                ) : (
                  'Iniciar sesión'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;