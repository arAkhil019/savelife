import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Register({ setUser, setToken }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    bloodGroup: '',
    role: 'Donor',
    availability: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const getCoords = () =>
      new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation not supported'));
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            resolve({ latitude, longitude });
          },
          (err) => reject(err),
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });

    try {
      const { latitude, longitude } = await getCoords();
      const res = await axios.post('/api/auth/register', {
        ...form,
        location: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
      });

      const { token, user } = res.data;
      setToken(token);
      setUser(user);
      localStorage.setItem('token', token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h2><i className="fa-solid fa-droplet" style={{ color: '#d32f2f' }}></i> Join SaveLife</h2>
      <p style={{ marginTop: '-1rem', marginBottom: '1.5rem', color: '#666', textAlign: 'center' }}>
        Register to donate or receive blood
      </p>
      {error && <div className="error"><i className="fa-solid fa-triangle-exclamation"></i> {error}</div>}
      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={onChange}
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Email Address"
          value={form.email}
          onChange={onChange}
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password (min 6 characters)"
          value={form.password}
          onChange={onChange}
          required
          minLength={6}
        />
        <select 
          name="bloodGroup" 
          value={form.bloodGroup} 
          onChange={onChange}
          required
          style={{ color: form.bloodGroup ? 'inherit' : '#9e9e9e' }}
        >
          <option value="" disabled>Select Blood Group</option>
          <option value="A+">A+</option>
          <option value="A-">A-</option>
          <option value="B+">B+</option>
          <option value="B-">B-</option>
          <option value="AB+">AB+</option>
          <option value="AB-">AB-</option>
          <option value="O+">O+</option>
          <option value="O-">O-</option>
        </select>
        <select name="role" value={form.role} onChange={onChange}>
          <option value="Donor">I want to Donate Blood</option>
          <option value="Recipient">I need Blood</option>
        </select>
        <button type="submit" disabled={loading} style={{ width: '100%', marginTop: '0.5rem' }}>
          {loading ? (
            <><i className="fa-solid fa-spinner fa-spin"></i> Getting your location...</>
          ) : (
            <><i className="fa-solid fa-location-dot"></i> Register with GPS Location</>
          )}
        </button>
      </form>
      <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '1rem' }}>
        <i className="fa-solid fa-location-dot"></i> We'll use your location to help find nearby donors
      </p>
      <p style={{ marginTop: '1rem' }}>
        Already registered? <Link to="/login">Sign In</Link>
      </p>
    </div>
  );
}

export default Register;
