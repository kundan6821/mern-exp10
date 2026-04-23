require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const app = express();

// ── Lazy MongoDB connection (required for Vercel serverless) ──────────────────
let isConnected = false;

async function connectDB() {
  if (isConnected) return;
  await mongoose.connect(process.env.MONGO_URI);
  isConnected = true;
  console.log('✅ MongoDB connected');
}

// ── Middleware ──────────────────────────────────────────────────────────────
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((o) => o.trim())
  : ['http://localhost:5173'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── DB connect middleware (ensures connection before every request) ────────────
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: 'Database connection failed' });
  }
});

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/todos',    require('./routes/todos'));
app.use('/api/blog',     require('./routes/blog'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/social',   require('./routes/social'));
app.use('/api/users',    require('./routes/users'));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ── Serve React build in production (non-Vercel only) ────────────────────────
if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  const clientBuild = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientBuild));
  app.get('*', (req, res) =>
    res.sendFile(path.join(clientBuild, 'index.html'))
  );
}

// ── Local dev: start server normally ─────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  connectDB().then(() => {
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  }).catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
}

// ── Export for Vercel serverless ──────────────────────────────────────────────
module.exports = app;
