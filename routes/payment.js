const express = require('express');
const router = express.Router();
const db = require('../config/db');

/* ======================
   ✅ GET PAYMENT STATUS
====================== */
router.get('/payment-status', (req, res) => {
    const user = req.session.user;

    if (!user) {
        return res.json({ success: false, msg: "Not logged in" });
    }

    db.query(
        "SELECT * FROM admissions WHERE student_id=? ORDER BY id DESC LIMIT 1",
        [user.id],
        (err, rows) => {
            if (err) {
                console.log(err);
                return res.json({ success: false });
            }

            if (rows.length === 0) {
                return res.json({ success: false, msg: "No application found" });
            }

            const app = rows[0];

            res.json({
                success: true,
                status: app.status,
                paid: app.paid,
                fee: app.fee
            });
        }
    );
});

/* ======================
   ✅ PAYMENT API
====================== */
router.post('/pay', (req, res) => {

    const user = req.session.user;

    if (!user) {
        return res.json({ success: false, msg: "Please login" });
    }

    const { method } = req.body;

    db.query(
        "SELECT * FROM admissions WHERE student_id=? ORDER BY id DESC LIMIT 1",
        [user.id],
        (err, rows) => {

            if (err) {
                console.log("SELECT ERROR:", err);
                return res.json({ success: false });
            }

            if (!rows.length) {
                return res.json({ success: false, msg: "No application found" });
            }

            const app = rows[0];

            // ❌ Not approved
            if (app.status !== 'Approved') {
                return res.json({ success: false, msg: "Waiting for approval" });
            }

            // ❌ Already paid
            if (app.paid === 'Yes') {
                return res.json({ success: false, msg: "Already paid" });
            }

            const txnId = "TXN" + Date.now();
            const date = new Date().toLocaleString();
            const amount = app.fee || 50000;

            // ✅ INSERT PAYMENT
            db.query(
                `INSERT INTO payments 
                (user_id, application_id, transaction_id, amount, method, status, date)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [user.id, app.id, txnId, amount, method, "SUCCESS", date],
                (err2) => {

                    if (err2) {
                        console.log("INSERT ERROR:", err2);
                        return res.json({ success: false });
                    }

                    // ✅ UPDATE APPLICATION
                    db.query(
                        "UPDATE admissions SET paid='Yes' WHERE id=?",
                        [app.id],
                        (err3) => {

                            if (err3) {
                                console.log("UPDATE ERROR:", err3);
                            }

                            return res.json({
                                success: true,
                                txn: txnId,
                                date,
                                amount,
                                method,
                                name: app.name,
                                course: app.course
                            });
                        }
                    );
                }
            );
        }
    );
});

module.exports = router;