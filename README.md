# SaveLife - Blood Donation Management System

A full-stack MERN application for connecting blood donors with those in need. Users can register as donors or recipients, update their availability, and search for nearby donors using GPS or location-based search.

## Features

- **User Authentication** - Secure JWT-based login and registration
- **Role Selection** - Register as a Donor or Recipient
- **Blood Group Management** - All blood groups supported (A+, A-, B+, B-, AB+, AB-, O+, O-)
- **GPS Location** - Automatic location capture during registration
- **Nearby Search** - Find donors by GPS detection or text-based location search
- **Availability Toggle** - Donors can mark themselves available/unavailable
- **Demo Mode** - Works without MongoDB using pre-populated sample data

## Tech Stack

- **Frontend**: React 18, React Router DOM, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose (optional - has demo mode)
- **Authentication**: JWT (JSON Web Tokens), bcrypt
- **Geocoding**: OpenStreetMap Nominatim API

---

## Prerequisites

Ensure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)
- **Git**
- **MongoDB** (optional - app works in demo mode without it)

### Verify Prerequisites

```bash
# Check Node.js version
node --version
# Expected: v16.x.x or higher

# Check npm version
npm --version
# Expected: 8.x.x or higher

# Check Git version
git --version
# Expected: git version 2.x.x

# Check MongoDB (optional)
mongod --version
# Expected: db version v5.x or higher
```

---

## Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd savelife
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
cd ..
```

### 4. Verify Installed Modules

**Backend modules** (run from root `savelife` directory):

```bash
# Check if all required packages are installed
npm list express mongoose cors bcryptjs jsonwebtoken axios

# Expected output should show versions for:
# - express
# - mongoose
# - cors
# - bcryptjs
# - jsonwebtoken
# - axios
```

**Frontend modules** (run from `client` directory):

```bash
cd client
npm list react react-dom react-router-dom axios

# Expected output should show versions for:
# - react
# - react-dom
# - react-router-dom
# - axios
```

---

## Configuration (Optional)

Create a `.env` file in the root directory to configure MongoDB:

```env
MONGODB_URI=mongodb://localhost:27017/savelife
JWT_SECRET=your_secret_key_here
PORT=5000
```

> **Note**: If `MONGODB_URI` is not set, the app runs in **Demo Mode** with pre-populated sample data (25 users in Hyderabad area).

---

## Running the Application

### Option 1: Run in Demo Mode (No MongoDB Required)

```bash
# From the root savelife directory
node server.js
```

The server starts at `http://localhost:5000` with 25 demo users.

### Option 2: Run with MongoDB

1. Start MongoDB service
2. Set `MONGODB_URI` in `.env` file
3. Run `node server.js`

### Option 3: Run Frontend in Development Mode

```bash
# Terminal 1 - Start backend
node server.js

# Terminal 2 - Start frontend dev server
cd client
npm start
```

Frontend dev server runs at `http://localhost:3000`

### Option 4: Serve Built Frontend via Backend

```bash
# Build the frontend
cd client
npm run build
cd ..

# Start server (serves React build automatically)
node server.js
```

Access the app at `http://localhost:5000`

---

## Demo Credentials

When running in Demo Mode, use these credentials to login:

| Email | Password |
|-------|----------|
| priya.sharma@email.com | password123 |
| rahul.kumar@email.com | password123 |
| ananya.reddy@email.com | password123 |

All demo users have the password: `password123`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Register new user |
| POST | `/api/login` | User login |
| GET | `/api/users` | Get all users |
| GET | `/api/users/nearby` | Find nearby donors |
| PATCH | `/api/users/availability` | Toggle availability |
| GET | `/api/geocode` | Geocode location text |
| GET | `/api/status` | Check server mode |

---

## Project Structure

```
savelife/
├── server.js           # Express backend server
├── package.json        # Backend dependencies
├── models/
│   └── User.js         # Mongoose user schema
└── client/
    ├── package.json    # Frontend dependencies
    ├── public/
    │   └── index.html  # HTML template
    └── src/
        ├── App.js      # Main React component
        ├── index.js    # React entry point
        ├── index.css   # Global styles
        └── components/
            ├── Dashboard.js  # Main dashboard
            └── Register.js   # Registration form
```

---

## Troubleshooting

### "Module not found" errors

```bash
# Reinstall all dependencies
rm -rf node_modules package-lock.json
npm install

cd client
rm -rf node_modules package-lock.json
npm install
```

### Port already in use

```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or use a different port
PORT=3001 node server.js
```

### MongoDB connection issues

The app will automatically fall back to Demo Mode if MongoDB is unavailable. Check the console for:
```
🎮 Running in DEMO MODE (no MongoDB)
```

---

## License

MIT License
