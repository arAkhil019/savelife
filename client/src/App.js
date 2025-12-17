import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Register from './components/Register';
import Dashboard from './components/Dashboard';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
axios.defaults.baseURL = API_BASE;

function Login({ setUser, setToken }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      const { token, user } = res.data;
      setToken(token);
      setUser(user);
      localStorage.setItem('token', token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="auth-card">
      <h2><i className="fa-solid fa-droplet" style={{ color: '#d32f2f' }}></i> SaveLife</h2>
      <p style={{ marginTop: '-1rem', marginBottom: '1.5rem', color: '#666' }}>Blood Donation Network</p>
      {error && <p className="error"><i className="fa-solid fa-circle-exclamation"></i> {error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email address"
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
        <button type="submit" style={{ width: '100%' }}>
          <i className="fa-solid fa-right-to-bracket"></i> Sign In
        </button>
      </form>
      <p style={{ marginTop: '1.5rem' }}>
        New here? <Link to="/register">Create an account</Link>
      </p>
      <div style={{ 
        marginTop: '1.5rem', 
        padding: '1rem', 
        background: '#f5f5f5', 
        borderRadius: '8px',
        fontSize: '0.85rem'
      }}>
        <strong><i className="fa-solid fa-circle-info"></i> Demo Credentials:</strong><br />
        Email: <code>ravi@demo.com</code><br />
        Password: <code>demo123</code>
      </div>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchMe = async () => {
      if (!token) return;
      try {
        const res = await axios.get('/api/users/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data);
      } catch (err) {
        console.error(err);
        setUser(null);
        localStorage.removeItem('token');
        setToken(null);
      }
    };
    fetchMe();
  }, [token]);

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  return (
    <Router>
      <div className="nav">
        <Link to="/" className="brand"><i className="fa-solid fa-droplet"></i> SaveLife</Link>
        <Link to="/dashboard"><i className="fa-solid fa-gauge-high"></i> Dashboard</Link>
        {!token && <Link to="/register"><i className="fa-solid fa-user-plus"></i> Register</Link>}
        {token ? (
          <button className="linkish" onClick={handleLogout}>
            <i className="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        ) : (
          <Link to="/login"><i className="fa-solid fa-right-to-bracket"></i> Login</Link>
        )}
      </div>
      <div className="container">
        <Routes>
          <Route path="/register" element={<Register setUser={setUser} setToken={setToken} />} />
          <Route path="/login" element={<Login setUser={setUser} setToken={setToken} />} />
          <Route
            path="/dashboard"
            element={
              token ? (
                <Dashboard user={user} token={token} onUserUpdate={setUser} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route path="/" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
