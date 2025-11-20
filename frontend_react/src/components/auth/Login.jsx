import { useState } from 'react';
import axios from 'axios';
import './Login.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3020';

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [alias, setAlias] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('🔐 Enviando login...');
      
      const response = await axios.post(`${API_URL}/api/v1/auth/login`, {
        email,
        alias
      });

      console.log('📥 Respuesta recibida:', response.data);

      // CDS devuelve formato OData: { "@odata.context": "...", "value": "..." }
      // Extraer el valor y parsearlo
      let parsedData;
      if (response.data && response.data.value) {
        // Si viene en formato OData, extraer el value
        parsedData = typeof response.data.value === 'string' 
          ? JSON.parse(response.data.value) 
          : response.data.value;
      } else {
        // Si no viene en OData, parsear directamente
        parsedData = typeof response.data === 'string' 
          ? JSON.parse(response.data) 
          : response.data;
      }

      console.log('📦 Datos parseados:', parsedData);

      if (parsedData.success && parsedData.user) {
        console.log('✅ Login exitoso:', parsedData.user.userid);
        
        // Guardar usuario en localStorage
        localStorage.setItem('user', JSON.stringify(parsedData.user));
        
        // Notificar al padre
        onLoginSuccess(parsedData.user);
      } else {
        console.error('❌ Respuesta sin success o user:', parsedData);
        setError('Respuesta inválida del servidor');
      }
    } catch (err) {
      console.error('❌ Error en login:', err);
      const errorMsg = err.response?.data?.error?.message || err.response?.data?.error || err.message || 'Error al iniciar sesión';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">🗨️ Channels</h1>
        <p className="login-subtitle">Inicia sesión para continuar</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu.email@ejemplo.com"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="alias">Alias</label>
            <input
              id="alias"
              type="text"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="tu_alias"
              required
              disabled={loading}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="login-hint">
          💡 Usa tu email y alias para iniciar sesión.
        </p>
      </div>
    </div>
  );
}

export default Login;
