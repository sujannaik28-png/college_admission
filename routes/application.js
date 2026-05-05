const express = require('express');
const router = express.Router();
const db = require('../config/db');

/* ======================
    ✅ APPLY ADMISSION
====================== */
router.post('/apply-admission', (req, res) => {
    const user = req.session.user;

    if (!user) {
        return res.send(`<script>alert("❌ Not logged in"); location.href="/login.html";</script>`);
    }

    let {
        name,
        phone,
        father_name,
        sslc,
        puc,
        course,
        type,
        cet_rank
    } = req.body;

    // 🔧 Trim strings (prevents blank/space issues)
    name = (name || '').trim();
    phone = (phone || '').trim();
    father_name = (father_name || '').trim();
    course = (course || '').trim();
    type = (type || '').trim();

    // 🔍 Debug
    console.log("BODY:", req.body);

    // ✅ Validation
    if (!name || !phone || !father_name || !sslc || !puc || !course || !type) {
        return res.send(`<script>alert("❌ All fields required"); history.back();</script>`);
    }

    const fee = (type === "CET") ? 50000 : 300000;

    const sql = `
        INSERT INTO admissions 
        (student_id, name, phone, father_name, sslc_marks, puc_marks, admission_type, status, payment_method, fee, paid, cet_rank, course) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        user.id,
        String(name),
        String(phone),
        String(father_name),
        Number(sslc),
        Number(puc),
        String(type),
        'Pending',
        null,
        Number(fee),
        'No',
        cet_rank ? Number(cet_rank) : null,
        String(course)
    ];

    console.log("SQL:", sql);
    console.log("VALUES:", values);

    db.query(sql, values, (err) => {
        if (err) {
            console.log("🔥 FULL ERROR:", err);

            // 👉 SHOW REAL ERROR
            return res.send(`
                 success: false,
    msg: err.sqlMessage
            `);
        }

        console.log("✅ Application submitted");

        return res.send(`
             success: true,
    msg: "Application submitted successfully"
        `);
    });
});


/* ======================
    ✅ CHECK STATUS (UI PAGE)
====================== */
router.get('/check-status', (req, res) => {
    const user = req.session.user;

    if (!user) return res.redirect('/login.html');

    db.query(
        "SELECT * FROM admissions WHERE student_id=? ORDER BY id DESC LIMIT 1",
        [user.id],
        (err, data) => {

            if (err) {
                console.log("❌ SELECT ERROR:", err);
                return res.send("❌ Database error");
            }

            if (data.length === 0) {
                return res.send("❌ No application found");
            }

            const app = data[0];

            const paymentStatus = (app.paid === 'Yes')
                ? "✅ Paid"
                : "❌ Not Paid";

            const payButton = (app.status === 'Approved' && app.paid === 'No')
                ? `<button onclick="location.href='/payment.html'">Pay Now</button>`
                : '';

            res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Application Status</title>

<style>
body {
  margin: 0;
  font-family: 'Segoe UI', sans-serif;
  color: white;
}

.bg {
  height: 100vh;
  background: url('https://images.unsplash.com/photo-1580582932707-520aed937b7b')
              center/cover no-repeat;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.bg::before {
  content: "";
  position: absolute;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.6);
}

.card {
  position: relative;
  z-index: 2;
  padding: 30px;
  border-radius: 15px;
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(15px);
  text-align: center;
  width: 350px;
}

button {
  padding: 10px 15px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(45deg, #00c6ff, #0072ff);
  color: white;
  cursor: pointer;
  margin-top: 10px;
}

.back-btn {
  position: absolute;
  top: 20px;
  left: 20px;
  padding: 10px 16px;
  border-radius: 10px;
  background: rgba(0,0,0,0.6);
  color: white;
  text-decoration: none;
  font-weight: bold;
  z-index: 9999;
}
</style>

</head>

<body>

<a href="/dashboard.html" class="back-btn">← Back</a>

<div class="bg">
  <div class="card">

    <h2>📋 Application Status</h2>

    <p><b>Name:</b> ${app.name}</p>
    <p><b>Course:</b> ${app.course}</p>
    <p><b>Status:</b> ${app.status}</p>
    <p><b>Fee:</b> ₹${app.fee}</p>
    <p><b>Payment:</b> ${paymentStatus}</p>

    ${payButton}

  </div>
</div>

</body>
</html>
            `);
        }
    );
});

module.exports = router;