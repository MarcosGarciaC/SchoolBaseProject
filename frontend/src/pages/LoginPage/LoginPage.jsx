import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

const LoginPage = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (email === 'admin@example.com' && password === '1234') {
      localStorage.setItem('isLoggedIn', 'true');
      if (typeof onLoginSuccess === 'function') onLoginSuccess();
      navigate('/');
    } else {
      alert('Credenciales incorrectas');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="illustration" aria-hidden="true" />
        <form className="login-form" onSubmit={handleLogin}>
          <div className="form-area">
            <h2>Bienvenido a tu <span className="muted">escuela</span>,</h2>
            <p className="subtitle">Inicia sesión para continuar</p>

            {/* Removed the misplaced "OR" as it seemed like a placeholder without context */}
            {/* If you intended alternative auth methods, add them here, e.g., Google login */}

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="form-footer">
              <a href="/forgot-password" className="forgot-link">¿Olvidaste tu contraseña?</a>
              <button type="submit" className="btn-login">Login</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;