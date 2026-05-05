const express = require('express');
const router = express.Router();
const db = require('../config/db');


// ======================
// ✅ REGISTER
// ======================
router.post('/register', (req, res) => {

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const phone = (req.body.phone || '').trim();
  const password = (req.body.password || '').trim();

  console.log("REGISTER:", name, email, phone, password);

  if (!name || !email || !phone || !password) {
    return res.send("All fields required ❌");
  }

  db.query(
    "INSERT INTO students (name,email,phone,password) VALUES (?,?,?,?)",
    [name, email, phone, password],
    (err) => {
      if (err) {
        console.log(err);
        return res.send("Error ❌");
      }

      res.send("OK");
    }
  );
});


// ======================
// ✅ LOGIN (FIXED PROPERLY)
// ======================
router.post('/login', (req, res) => {

  const login = (req.body.login || '').trim().toLowerCase();
  const password = (req.body.password || '').trim();

  console.log("LOGIN INPUT:", login, password);

  if (!login || !password) {
    return res.send("Invalid ❌");
  }

  db.query(
    "SELECT * FROM students",
    (err, results) => {

      if (err) {
        console.log(err);
        return res.send("Server Error ❌");
      }

      console.log("DB DATA:", results);

      // 🔥 Manual check (most reliable)
      const user = results.find(u =>
        (u.email.toLowerCase() === login || u.phone === login) &&
        u.password === password
      );

      if (!user) {
        return res.send("Invalid ❌");
      }

      // ✅ SAVE SESSION
      req.session.user = user;

      res.send("OK");
    }
  );
});


// ======================
// ✅ LOGOUT
// ======================
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login.html');
  });
});


module.exports = router;