const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();

/* ============================
   🚀 MIDDLEWARE
============================ */

// 1. Parse JSON bodies (CRITICAL for the /pay route fetch call)
app.use(express.json()); 

// 2. Parse URL-encoded bodies (For standard HTML form submissions)
app.use(express.urlencoded({ extended: true }));

// 3. Serve static files (HTML, CSS, JS) from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// 4. Session Configuration
app.use(session({
  secret: 'college_secret_key_123',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // Session expires in 24 hours
}));

/* ============================
   🛠️ ROUTES
============================ */

// Authentication Routes (Login, Register, Logout)
app.use('/', require('./routes/auth'));

// Application Routes (Apply, Check Status)
app.use('/', require('./routes/application'));

// Payment Routes (All Payment/Receipt logic)
app.use('/', require('./routes/payment'));

// Admin Routes (Approval, Rejection)
app.use('/', require('./routes/admin'));

/* ============================
   🛰️ SERVER STATUS & START
=========================== */

// Test route to verify server health
app.get('/health', (req, res) => {
  res.status(200).json({ status: "Online", message: "Server is running perfectly" });
});

// Handle 404 - Page Not Found
app.use((req, res) => {
  res.status(404).send("<h1>404 - Page Not Found</h1><p>The requested resource does not exist.</p>");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
  ✅ Server is live!
  --------------------------------------
  🔗 URL: http://localhost:${PORT}
  📁 Public Folder: /public
  📂 Routes Loaded: auth, application, payment, admin
  --------------------------------------
  `);
});