import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Dashboard({ user, token, onUserUpdate }) {
  const [users, setUsers] = useState([]);
  const [nearby, setNearby] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [locationQuery, setLocationQuery] = useState('');
  const [searchedLocation, setSearchedLocation] = useState('');

  const authHeader = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, statusRes] = await Promise.all([
          axios.get('/api/users'),
          axios.get('/api/status'),
        ]);
        setUsers(usersRes.data);
        setStatus(statusRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const toggleAvailability = async () => {
    try {
      const res = await axios.patch(
        '/api/users/availability',
        { availability: !user?.availability },
        authHeader
      );
      onUserUpdate(res.data);
      setUsers((list) => list.map((u) => (u._id === res.data._id ? res.data : u)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update availability');
    }
  };

  const findNearbyByGPS = async () => {
    setError('');
    setLoading(true);
    setSearchedLocation('');
    const getCoords = () =>
      new Promise((resolve, reject) => {
        if (!navigator.geolocation) reject(new Error('Geolocation not supported'));
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          (err) => reject(err),
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });

    try {
      const { lat, lng } = await getCoords();
      const res = await axios.get('/api/users/nearby', {
        params: { lat, lng, role: 'Donor' },
      });
      setNearby(res.data);
      setSearchedLocation('Your Current Location (GPS)');
    } catch (err) {
      setError(err.message || 'Could not fetch nearby donors');
    } finally {
      setLoading(false);
    }
  };

  const findNearbyByText = async (e) => {
    e.preventDefault();
    if (!locationQuery.trim()) {
      setError('Please enter a location');
      return;
    }

    setError('');
    setLoading(true);
    setSearchedLocation('');

    try {
      const geocodeRes = await axios.get('/api/geocode', {
        params: { q: locationQuery },
      });

      if (!geocodeRes.data || geocodeRes.data.length === 0) {
        setError('Location not found. Try a different search term (e.g., "Secunderabad, Hyderabad")');
        setLoading(false);
        return;
      }

      const { lat, lon, display_name } = geocodeRes.data[0];
      const res = await axios.get('/api/users/nearby', {
        params: { lat: parseFloat(lat), lng: parseFloat(lon), role: 'Donor' },
      });
      
      setNearby(res.data);
      setSearchedLocation(display_name);
    } catch (err) {
      setError(err.message || 'Could not search location');
    } finally {
      setLoading(false);
    }
  };

  const formatDistance = (distance) => {
    if (distance < 1000) return `${Math.round(distance)} m`;
    return `${(distance / 1000).toFixed(1)} km`;
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const [showAllUsers, setShowAllUsers] = useState(false);

  return (
    <div className="dashboard-layout">
      {/* Left Panel - Profile & Search */}
      <div className="left-panel">
        {/* Demo Banner */}
        {status?.mode === 'demo' && (
          <div className="demo-banner">
            <strong><i className="fa-solid fa-gamepad"></i> Demo Mode Active</strong>
            <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem' }}>
              Try searching: <em>Secunderabad</em>, <em>Ameerpet</em>, <em>HITEC City</em>
            </p>
          </div>
        )}

        {/* User Profile Card */}
        {user && (
          <div className="card profile-card">
            <div className="profile-header">
              <div className="user-avatar">{getInitials(user.name)}</div>
              <div className="user-info">
                <div className="name">{user.name}</div>
                <div className="blood-badge"><i className="fa-solid fa-droplet"></i> {user.bloodGroup}</div>
              </div>
            </div>
            <div className="profile-details">
              <p><i className="fa-solid fa-user-tag"></i> <strong>Role:</strong> {user.role}</p>
              <p><i className="fa-solid fa-location-dot"></i> <strong>Location:</strong> {user.city || 'Not specified'}</p>
            </div>
            <div className="availability-section">
              <div className={`status-badge ${user.availability ? 'available' : 'unavailable'}`}>
                {user.availability ? <><i className="fa-solid fa-check"></i> Available to Donate</> : <><i className="fa-solid fa-xmark"></i> Not Available</>}
              </div>
              <button className="small secondary" onClick={toggleAvailability}>
                <i className="fa-solid fa-toggle-on"></i> Toggle Status
              </button>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && <div className="error"><i className="fa-solid fa-triangle-exclamation"></i> {error}</div>}

        {/* Search Section */}
        <div className="card search-section">
          <h3><i className="fa-solid fa-magnifying-glass"></i> Find Donors</h3>
          
          <div className="search-method">
            <h4><i className="fa-solid fa-location-dot"></i> Use GPS Location</h4>
            <button onClick={findNearbyByGPS} disabled={loading} className="full-width">
              {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Locating...</> : <><i className="fa-solid fa-crosshairs"></i> Detect My Location</>}
            </button>
          </div>

          <div className="divider"><span>or</span></div>

          <div className="search-method">
            <h4><i className="fa-solid fa-keyboard"></i> Search by Location</h4>
            <form onSubmit={findNearbyByText} className="search-form">
              <input
                type="text"
                placeholder="Enter city or area..."
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
              />
              <button type="submit" disabled={loading}>
                {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-search"></i>}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Right Panel - Donor Results */}
      <div className="right-panel">
        {/* Search Results Header */}
        {searchedLocation && (
          <div className="search-location">
            <i className="fa-solid fa-location-dot"></i> <span>Searching near:</span> <strong>{searchedLocation}</strong>
          </div>
        )}

        <div className="section-header">
          <h3><i className="fa-solid fa-droplet"></i> Nearby Donors</h3>
          {nearby.length > 0 && <span className="results-count">{nearby.length} found</span>}
        </div>

        {nearby.length > 0 ? (
          <ul className="list donor-list">
            {nearby.map((u) => (
              <li key={u._id}>
                <div className="donor-avatar">{getInitials(u.name)}</div>
                <div className="donor-info">
                  <div className="donor-name">{u.name}</div>
                  {u.city && <div className="donor-location"><i className="fa-solid fa-location-dot"></i> {u.city}</div>}
                  <div className="donor-meta">
                    <span className="blood-badge small">
                      <i className="fa-solid fa-droplet"></i> {u.bloodGroup}
                    </span>
                    <span className={`status-badge ${u.availability ? 'available' : 'unavailable'}`}>
                      {u.availability ? <><i className="fa-solid fa-check"></i> Available</> : <><i className="fa-solid fa-xmark"></i> Unavailable</>}
                    </span>
                  </div>
                </div>
                {u.distance != null && (
                  <div className="donor-distance">
                    <div className="distance-value">{formatDistance(u.distance)}</div>
                    <div className="distance-label">away</div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="card empty-card">
            <div className="empty-state">
              <div className="empty-state-icon"><i className="fa-solid fa-hand-holding-droplet"></i></div>
              <p>Use GPS or search a location to find nearby blood donors</p>
            </div>
          </div>
        )}

        {/* Show All Users Button */}
        <div className="show-all-section">
          <button 
            className={`secondary full-width ${showAllUsers ? 'active' : ''}`} 
            onClick={() => setShowAllUsers(!showAllUsers)}
          >
            <i className={`fa-solid ${showAllUsers ? 'fa-chevron-up' : 'fa-users'}`}></i>
            {showAllUsers ? 'Hide All Users' : `View All Users (${users.length})`}
          </button>
        </div>

        {/* All Users List (Collapsible) */}
        {showAllUsers && (
          <div className="all-users-section">
            <div className="section-header">
              <h3><i className="fa-solid fa-users"></i> All Registered Users</h3>
              <span className="results-count">{users.length} total</span>
            </div>
            <ul className="list donor-list">
              {users.map((u) => (
                <li key={u._id}>
                  <div className="donor-avatar">{getInitials(u.name)}</div>
                  <div className="donor-info">
                    <div className="donor-name">{u.name}</div>
                    {u.city && <div className="donor-location"><i className="fa-solid fa-location-dot"></i> {u.city}</div>}
                    <div className="donor-meta">
                      <span className="blood-badge small">
                        <i className="fa-solid fa-droplet"></i> {u.bloodGroup}
                      </span>
                      <span className="role-badge">{u.role}</span>
                      <span className={`status-badge ${u.availability ? 'available' : 'unavailable'}`}>
                        {u.availability ? <><i className="fa-solid fa-check"></i> Available</> : <><i className="fa-solid fa-xmark"></i> Unavailable</>}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
