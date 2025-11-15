import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const { loginTeacher } = useAuth();
  const [user_name, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await loginTeacher(user_name, password);

    if (result.success) {
      navigate('/teacher/dashboard');
    } else {
      setError(result.error || 'Credenciales incorrectas');
    }
    setIsLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-illustration">
            <div className="illustration-content">
              {/* Logo SchoolEasy */}
              <div className="logo-container">
                <svg width="200" height="60" viewBox="0 0 270 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g id="Logo">
                    <g id="Vector 1">
                      <path
                        d="M51 30.2603C39.1714 21.5069 15.2514 4 14.2 4C13.5358 4 23.1464 11.0756 16.1714 20.138L51 30.2603Z"
                        fill="#F2BA1D"
                      />
                      <path
                        d="M10.9143 31.7414L29.3143 26.245L17.4857 24.4129L10.9143 31.7414Z"
                        fill="#F2BA1D"
                      />
                    </g>
                    <path
                      d="M9.45453 5.79168C9.15151 5.93056 8.84849 6.06944 8.54547 6.20832C9.13351 7.24725 9.71017 8.22112 10.3124 9.24359C11.824 11.7968 13.3453 14.3184 14.94 16.8086C15.869 18.256 16.8463 19.6732 17.9029 21.0336C19.7344 23.316 21.3315 25.8419 24.0719 27.5737C25.4022 28.42 27.5027 28.8243 29.2196 27.9286C30.9187 27.0767 31.9683 25.6453 32.7307 24.1908C32.7529 24.1478 32.775 24.1052 32.797 24.063C33.7309 22.2829 34.7122 20.542 36.4629 20.0392C40.4513 19.1304 44.9979 22.909 47.9113 26.4361C49.6834 28.6266 51.2842 30.9713 52.7176 33.3936C53.0023 33.8764 53.2612 34.3657 53.4937 34.8631C53.9742 35.91 54.4307 37.0778 54.5152 38.1225C54.8384 38.0408 55.1616 37.9592 55.4848 37.8775C54.8857 36.7128 54.2038 35.8269 53.5846 34.8134C53.2909 34.348 53.0023 33.8764 52.7176 33.3936C51.2842 30.9713 49.6834 28.6266 47.9113 26.4361C44.8215 23.0047 42.1256 17.9867 36.0906 18.0742C33.3314 18.4184 31.2449 20.541 30.138 22.6738C30.1114 22.7248 30.085 22.7762 30.0588 22.8281C28.8498 25.2443 27.4255 27.0729 24.6739 26.2206C22.0681 25.4178 19.6927 23.3094 17.9029 21.0336C16.8463 19.6732 15.869 18.256 14.94 16.8086C13.345 14.3181 11.9697 11.7059 10.769 9.00818C10.2908 7.9313 9.8576 6.88079 9.45453 5.79168Z"
                      fill="white"
                      id="Vector 2"
                    />
                  </g>
                  {/* Text "SchoolEasy" */}
                  <text
                    x="58"
                    y="35"
                    fontFamily="'Instrument Serif', serif"
                    fontSize="24"
                    fill="white"
                    fontWeight="bold"
                  >
                    SchoolEasy
                  </text>
                </svg>
              </div>
              <div className="welcome-text">
                <h3>Bienvenido de vuelta</h3>
                <p>Ingresa a tu portal educativo</p>
              </div>
            </div>
          </div>
          
          <div className="login-form-section">
            <form className="login-form" onSubmit={handleLogin}>
              <div className="form-header">
                <h2>Iniciar Sesión</h2>
                <p>Ingresa tus credenciales para continuar</p>
              </div>

              {/* Mensaje de error */}
              {error && (
                <div className="error-message">
                  <span>{error}</span>
                </div>
              )}

              <div className="input-group">
                <div className="input-container">
                  <input
                    type="text"
                    placeholder=" "
                    value={user_name}
                    onChange={(e) => setUserName(e.target.value)}
                    required
                    disabled={isLoading}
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
                    type="password"
                    placeholder=" "
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                  <label>Contraseña</label>
                  <span className="input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M18 8H17V6C17 3.24 14.76 1 12 1C9.24 1 7 3.24 7 6V8H6C4.9 8 4 8.9 4 10V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V10C20 8.9 19.1 8 18 8ZM12 17C10.9 17 10 16.1 10 15C10 13.9 10.9 13 12 13C13.1 13 14 13.9 14 15C14 16.1 13.1 17 12 17ZM15.1 8H8.9V6C8.9 4.29 10.29 2.9 12 2.9C13.71 2.9 15.1 4.29 15.1 6V8Z" fill="currentColor"/>
                    </svg>
                  </span>
                </div>
              </div>

              <div className="form-options">
                <a href="/forgot-password" className="forgot-link">
                  ¿Olvidaste tu contraseña?
                </a>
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

              <div className="login-footer">
                <p>¿Primera vez aquí? <a href="/register">Contacta al administrador</a></p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;