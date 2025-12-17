const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

// ============ DEMO MODE SETUP ============
let useDemoMode = true;
let User = null;

// In-memory demo data store
const demoUsers = [];
let demoIdCounter = 1;

// Generate demo users with locations around Hyderabad, India (500075 - Secunderabad area)
function initializeDemoData() {
  const demoData = [
    // === SECUNDERABAD & NEARBY (500075 core area) ===
    { name: 'Ravi Kumar', email: 'ravi@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'O+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.5014, 17.4399] }, city: 'Secunderabad (Clock Tower)' },
    { name: 'Priya Reddy', email: 'priya@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'A+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.5120, 17.4455] }, city: 'Secunderabad (Paradise)' },
    { name: 'Suresh Rao', email: 'suresh@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'B+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.4983, 17.4523] }, city: 'Trimulgherry' },
    { name: 'Lakshmi Devi', email: 'lakshmi@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'AB+', role: 'Recipient', availability: true, location: { type: 'Point', coordinates: [78.5189, 17.4678] }, city: 'Alwal' },
    
    // === MALKAJGIRI & SURROUNDING ===
    { name: 'Venkat Sharma', email: 'venkat@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'O-', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.5271, 17.4556] }, city: 'Malkajgiri' },
    { name: 'Anitha Kumari', email: 'anitha@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'A-', role: 'Donor', availability: false, location: { type: 'Point', coordinates: [78.5356, 17.4612] }, city: 'ECIL' },
    { name: 'Rajesh Naidu', email: 'rajesh@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'B-', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.5445, 17.4789] }, city: 'AS Rao Nagar' },
    
    // === KOMPALLY & NORTH HYDERABAD ===
    { name: 'Srinivas Goud', email: 'srinivas@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'O+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.4867, 17.5234] }, city: 'Kompally' },
    { name: 'Swathi Reddy', email: 'swathi@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'A+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.4756, 17.5089] }, city: 'Bowenpally' },
    { name: 'Mahesh Yadav', email: 'mahesh@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'AB-', role: 'Recipient', availability: true, location: { type: 'Point', coordinates: [78.4623, 17.4834] }, city: 'Karkhana' },
    
    // === MARREDPALLY & TARNAKA ===
    { name: 'Deepika Sharma', email: 'deepika@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'B+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.5234, 17.4345] }, city: 'Marredpally' },
    { name: 'Arun Kumar', email: 'arun@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'O+', role: 'Donor', availability: false, location: { type: 'Point', coordinates: [78.5456, 17.4267] }, city: 'Tarnaka' },
    { name: 'Kavitha Rani', email: 'kavitha@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'A+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.5523, 17.4189] }, city: 'Habsiguda' },
    
    // === BEGUMPET & AMEERPET ===
    { name: 'Krishna Murthy', email: 'krishna@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'AB+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.4678, 17.4412] }, city: 'Begumpet' },
    { name: 'Sunitha Devi', email: 'sunitha@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'O-', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.4489, 17.4367] }, city: 'Ameerpet' },
    { name: 'Ramesh Babu', email: 'ramesh@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'B+', role: 'Recipient', availability: true, location: { type: 'Point', coordinates: [78.4556, 17.4289] }, city: 'SR Nagar' },
    
    // === KUKATPALLY & HITEC CITY ===
    { name: 'Sravani Reddy', email: 'sravani@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'A-', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.4123, 17.4945] }, city: 'Kukatpally' },
    { name: 'Naveen Kumar', email: 'naveen@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'O+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.3734, 17.4489] }, city: 'HITEC City' },
    { name: 'Mounika Sai', email: 'mounika@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'B-', role: 'Donor', availability: false, location: { type: 'Point', coordinates: [78.3567, 17.4378] }, city: 'Madhapur' },
    
    // === UPPAL & LB NAGAR ===
    { name: 'Sai Krishna', email: 'saikrishna@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'AB+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.5589, 17.3989] }, city: 'Uppal' },
    { name: 'Divya Sri', email: 'divya@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'A+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.5478, 17.3456] }, city: 'LB Nagar' },
    { name: 'Harish Goud', email: 'harish@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'O+', role: 'Recipient', availability: true, location: { type: 'Point', coordinates: [78.5623, 17.3678] }, city: 'Nagole' },
    
    // === JUBILEE HILLS & BANJARA HILLS ===
    { name: 'Sneha Kapoor', email: 'sneha@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'B+', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.4078, 17.4312] }, city: 'Jubilee Hills' },
    { name: 'Vikram Singh', email: 'vikram@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'O-', role: 'Donor', availability: true, location: { type: 'Point', coordinates: [78.4234, 17.4156] }, city: 'Banjara Hills' },
    { name: 'Pooja Mehta', email: 'pooja@demo.com', password: '$2a$10$abcdefghijklmnopqrstuv', bloodGroup: 'A+', role: 'Donor', availability: false, location: { type: 'Point', coordinates: [78.4389, 17.4023] }, city: 'Somajiguda' },
  ];

  demoData.forEach((u) => {
    demoUsers.push({
      _id: `demo_${demoIdCounter++}`,
      ...u,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  });

  console.log(`Demo mode: Loaded ${demoUsers.length} donors across Hyderabad (500075 area)`);
}

// Calculate distance between two points (Haversine formula)
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

// ============ DATABASE CONNECTION ============
async function connectDatabase() {
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI);
      console.log('MongoDB connected');
      User = require('./models/User');
      useDemoMode = false;
      return;
    } catch (err) {
      console.warn('MongoDB connection failed:', err.message);
      console.log('Falling back to demo mode...');
    }
  } else {
    console.log('No MONGODB_URI found in environment');
  }

  // Demo mode
  useDemoMode = true;
  console.log('Running in DEMO MODE with in-memory data');
  initializeDemoData();
}

// ============ AUTH MIDDLEWARE ============
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No auth token' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Invalid auth header' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// ============ AUTH ROUTES ============
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, bloodGroup, role, availability, location } = req.body;
    if (!email || !password || !name || !bloodGroup || !role || !location) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (useDemoMode) {
      // Demo mode registration
      const existing = demoUsers.find((u) => u.email === email);
      if (existing) return res.status(409).json({ message: 'Email already registered' });

      const hashed = await bcrypt.hash(password, 10);
      const newUser = {
        _id: `demo_${demoIdCounter++}`,
        name,
        email,
        password: hashed,
        bloodGroup,
        role,
        availability: availability ?? true,
        location,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      demoUsers.push(newUser);

      const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({
        token,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          bloodGroup: newUser.bloodGroup,
          role: newUser.role,
          availability: newUser.availability,
          location: newUser.location,
        },
      });
    }

    // MongoDB mode
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
      bloodGroup,
      role,
      availability: availability ?? true,
      location,
    });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bloodGroup: user.bloodGroup,
        role: user.role,
        availability: user.availability,
        location: user.location,
      },
    });
  } catch (err) {
    console.error('Register error', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing credentials' });

    if (useDemoMode) {
      // Demo mode: Allow login with any demo user using password "demo123"
      const user = demoUsers.find((u) => u.email === email);
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });

      // For demo users, accept "demo123" as password, or check hashed password for new registrations
      const isDemoPassword = password === 'demo123';
      const isHashedMatch = user.password.startsWith('$2a$10$abc')
        ? false
        : await bcrypt.compare(password, user.password);

      if (!isDemoPassword && !isHashedMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
      return res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          bloodGroup: user.bloodGroup,
          role: user.role,
          availability: user.availability,
          location: user.location,
        },
      });
    }

    // MongoDB mode
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bloodGroup: user.bloodGroup,
        role: user.role,
        availability: user.availability,
        location: user.location,
      },
    });
  } catch (err) {
    console.error('Login error', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  res.json({ message: 'Logged out' });
});

// ============ USER ROUTES ============
app.get('/api/users/me', authMiddleware, async (req, res) => {
  try {
    if (useDemoMode) {
      const user = demoUsers.find((u) => u._id === req.userId);
      if (!user) return res.status(404).json({ message: 'User not found' });
      const { password, ...userWithoutPassword } = user;
      return res.json(userWithoutPassword);
    }

    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('Me error', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/users/availability', authMiddleware, async (req, res) => {
  try {
    const { availability } = req.body;

    if (useDemoMode) {
      const userIndex = demoUsers.findIndex((u) => u._id === req.userId);
      if (userIndex === -1) return res.status(404).json({ message: 'User not found' });

      demoUsers[userIndex].availability = !!availability;
      demoUsers[userIndex].updatedAt = new Date();

      const { password, ...userWithoutPassword } = demoUsers[userIndex];
      return res.json(userWithoutPassword);
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { availability: !!availability },
      { new: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('Availability error', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ NEARBY SEARCH ============
app.get('/api/users/nearby', async (req, res) => {
  try {
    const { lat, lng, role, maxDistance } = req.query;
    if (!lat || !lng) return res.status(400).json({ message: 'lat and lng are required' });

    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);
    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      return res.status(400).json({ message: 'Invalid coordinates' });
    }

    const maxDist = maxDistance ? Number(maxDistance) : 50000; // 50km default

    if (useDemoMode) {
      // Demo mode: Calculate distances and sort
      let results = demoUsers.map((user) => {
        const [userLng, userLat] = user.location.coordinates;
        const distance = calculateDistance(parsedLat, parsedLng, userLat, userLng);
        return { ...user, distance };
      });

      // Filter by max distance
      results = results.filter((u) => u.distance <= maxDist);

      // Filter by role if specified
      if (role) {
        results = results.filter((u) => u.role === role);
      }

      // Sort by distance (nearest first)
      results.sort((a, b) => a.distance - b.distance);

      // Remove password from results
      results = results.map(({ password, ...rest }) => rest);

      return res.json(results);
    }

    // MongoDB mode
    const query = {
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parsedLng, parsedLat] },
          $maxDistance: maxDist,
        },
      },
    };

    if (role) query.role = role;

    const users = await User.find(query).select('-password');
    res.json(users);
  } catch (err) {
    console.error('Nearby error', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/users', async (_req, res) => {
  try {
    if (useDemoMode) {
      const results = demoUsers.map(({ password, ...rest }) => rest);
      return res.json(results);
    }

    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error('List users error', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ GEOCODING PROXY ============
app.get('/api/geocode', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: 'Query parameter "q" is required' });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`,
      {
        headers: {
          'User-Agent': 'SaveLife Blood Donation App/1.0',
        },
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({ message: 'Geocoding service error' });
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error('Geocode error', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ STATUS ENDPOINT ============
app.get('/api/status', (_req, res) => {
  res.json({
    mode: useDemoMode ? 'demo' : 'production',
    message: useDemoMode
      ? 'Running in demo mode with sample data. Set MONGODB_URI in .env to use MongoDB.'
      : 'Connected to MongoDB',
  });
});

// ============ START SERVER ============
connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    if (useDemoMode) {
      console.log('\n📋 DEMO CREDENTIALS:');
      console.log('   Email: alice@demo.com (or any demo user)');
      console.log('   Password: demo123\n');
    }
  });
});
