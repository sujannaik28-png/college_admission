const express = require('express');
const router = express.Router();
const db = require('../config/db');


// ======================
// ✅ ADMIN LOGIN
// ======================
router.post('/admin-login', (req, res) => {

  let username = (req.body.username || '').trim().toLowerCase();
  let password = (req.body.password || '').trim();

  db.query("SELECT * FROM admin", (err, results) => {

    if (err) {
      console.log(err);
      return res.send("Server Error");
    }

    const admin = results.find(user =>
      user.username.toLowerCase() === username &&
      user.password === password
    );

    if (admin) {
      req.session.admin = admin;
      return res.send("OK");
    } else {
      return res.send("Invalid");
    }

  });
});


// ======================
// ✅ ADMIN DASHBOARD
// ======================
router.get('/admin-dashboard', (req, res) => {

  if (!req.session.admin) {
    return res.send("Access Denied ❌");
  }

  db.query("SELECT * FROM admissions", (err, data) => {

    if (err) {
      console.log(err);
      return res.send("Database Error ❌");
    }

    let html = `
    <html>
    <head>
      <title>Admin Dashboard</title>

      <style>
body {
  font-family: 'Segoe UI', sans-serif;
  background: #f4f6f9;
  margin: 0;
  padding: 30px;
}

/* TOP BAR */
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

/* LOGOUT BUTTON */
button {
  padding: 8px 14px;
  border: none;
  background: #3498db;
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

/* TABLE CONTAINER */
.table-container {
  max-width: 900px;
  margin: auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  overflow: hidden;
}

/* TABLE */
table {
  width: 100%;
  border-collapse: collapse;
}

/* HEADER */
th {
  background: #2c3e50;
  color: white;
  font-size: 14px;
  padding: 10px;
}

/* ROWS */
td {
  padding: 8px;
  font-size: 13px;
  border-bottom: 1px solid #eee;
}

/* STRIPES */
tr:nth-child(even) {
  background: #fafafa;
}

/* ACTION BUTTONS */
a {
  text-decoration: none;
  padding: 5px 10px;
  border-radius: 5px;
  color: white;
  font-size: 12px;
  margin: 2px;
  display: inline-block;
}

.approve { background: #2ecc71; }
.reject { background: #e74c3c; }
.delete { background: #c0392b; }

/* HOVER EFFECT */
a:hover {
  opacity: 0.85;
}
</style>
    </head>

    <body>

    <div class="top-bar">
      <h2>Admin Dashboard 🎓</h2>
      <button onclick="logout()">Logout</button>
    </div>

    <table>
      <tr>
        <th>Name</th>
        <th>Phone</th>
        <th>Course</th>
        <th>Type</th>
        <th>Fee</th>
        <th>Status</th>
        <th>Action</th>
      </tr>
    `;

    data.forEach(row => {
      html += `
      <tr>
        <td>${row.name || ''}</td>
        <td>${row.phone || ''}</td>
        <td>${row.course || ''}</td>
        <td>${row.admission_type || ''}</td>
        <td>₹${row.fee || 0}</td>
        <td>${row.status || 'Pending'}</td>
        <td>
          <a class="approve" href="/approve/${row.id}">Approve</a>
          <a class="reject" href="/reject/${row.id}">Reject</a>
          <a class="delete" href="#" onclick="deleteApp(${row.id})">Delete</a>
        </td>
      </tr>
      `;
    });

    html += `
    </table>

    <script>
      function logout(){
        fetch('/logout')
        .then(()=> window.location.href='/admin.html');
      }

      function deleteApp(id){
        if(confirm("Are you sure you want to delete this application?")){
          window.location.href = "/delete/" + id;
        }
      }
    </script>

    </body>
    </html>
    `;

    res.send(html);
  });
});


// ======================
// ✅ APPROVE
// ======================
router.get('/approve/:id', (req, res) => {
  db.query(
    "UPDATE admissions SET status='Approved' WHERE id=?",
    [req.params.id],
    () => res.redirect('/admin-dashboard')
  );
});


// ======================
// ❌ REJECT
// ======================
router.get('/reject/:id', (req, res) => {
  db.query(
    "UPDATE admissions SET status='Rejected' WHERE id=?",
    [req.params.id],
    () => res.redirect('/admin-dashboard')
  );
});


// ======================
// 🗑 DELETE
// ======================
router.get('/delete/:id', (req, res) => {

  if (!req.session.admin) {
    return res.send("Access Denied ❌");
  }

  db.query(
    "DELETE FROM admissions WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) {
        console.log(err);
        return res.send("❌ Delete Failed");
      }

      res.redirect('/admin-dashboard');
    }
  );
});


// ======================
// ✅ LOGOUT
// ======================
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/admin.html');
  });
});


module.exports = router;