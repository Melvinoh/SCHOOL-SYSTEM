import jwt from "jsonwebtoken";
import pool from "../config/database.js";

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function signParentToken(parent) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    return jwt.sign(
        {
            sub: String(parent.id),
            role: "parent",
            tokenType: "parent"
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "12h",
            issuer: "school-system",
            audience: "school-system-parent-app"
        }
    );
}

export async function parentLogin(req, res, next) {
    try {
        const code = String(
            req.body.parentCode ?? req.body.parent_code ?? ""
        ).trim();

        if (!/^\d{4}$/.test(code)) {
            throw fail("Enter your four-digit parent code.");
        }

        const [rows] = await pool.execute(
            `SELECT id, first_name, second_name, email, phone, status
             FROM parents
             WHERE parent_code = ?
             LIMIT 1`,
            [code]
        );

        if (!rows.length || rows[0].status !== "active") {
            throw fail("Invalid parent code or inactive account.", 401);
        }

        const parent = rows[0];

        res.json({
            success: true,
            message: "Parent login successful.",
            data: {
                token: signParentToken(parent),
                parent: {
                    id: parent.id,
                    firstName: parent.first_name,
                    secondName: parent.second_name,
                    email: parent.email,
                    phone: parent.phone
                }
            }
        });
    } catch (error) {
        next(error);
    }
}

export function parentAuthMiddleware(req, res, next) {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Parent login is required."
        });
    }

    try {
        const decoded = jwt.verify(
            header.slice(7).trim(),
            process.env.JWT_SECRET,
            {
                issuer: "school-system",
                audience: "school-system-parent-app"
            }
        );

        if (
            decoded.role !== "parent" ||
            decoded.tokenType !== "parent"
        ) {
            throw new Error("Invalid parent token.");
        }

        req.parent = { id: Number(decoded.sub) };
        next();
    } catch {
        res.status(401).json({
            success: false,
            message: "Parent session is invalid or expired."
        });
    }
}

async function getParent(req) {
    const [rows] = await pool.execute(
        `SELECT id, first_name, second_name, email, phone,
                occupation, address, status
         FROM parents
         WHERE id = ?
         LIMIT 1`,
        [req.parent.id]
    );

    if (!rows.length || rows[0].status !== "active") {
        throw fail("Parent account not found or inactive.", 401);
    }

    return rows[0];
}

async function getChild(parent, studentId) {
    if (!/^[1-9][0-9]*$/.test(String(studentId))) {
        throw fail("Invalid student ID.");
    }

    const [rows] = await pool.execute(
        `SELECT s.id, s.first_name, s.second_name,
                s.admission_number, s.gender, s.date_of_birth,
                s.admission_date, s.status, s.class_id,
                c.name AS class_name, c.level AS class_level
         FROM students s
         LEFT JOIN school_classes c ON c.id = s.class_id
         WHERE s.id = ? AND s.parent_phone = ?
         LIMIT 1`,
        [studentId, String(parent.phone || "").trim()]
    );

    if (!rows.length) {
        throw fail(
            "This student is not linked to your parent account.",
            404
        );
    }

    return rows[0];
}

async function getChildren(parent) {
    if (!parent.phone) return [];

    const [rows] = await pool.execute(
        `SELECT s.id, s.first_name, s.second_name,
                s.admission_number, s.gender, s.date_of_birth,
                s.admission_date, s.status, s.class_id,
                c.name AS class_name, c.level AS class_level
         FROM students s
         LEFT JOIN school_classes c ON c.id = s.class_id
         WHERE s.parent_phone = ?
         ORDER BY s.first_name, s.second_name`,
        [String(parent.phone).trim()]
    );

    return rows;
}

export async function getParentProfile(req, res, next) {
    try {
        const parent = await getParent(req);
        const children = await getChildren(parent);

        res.json({
            success: true,
            data: {
                parent: {
                    id: parent.id,
                    firstName: parent.first_name,
                    secondName: parent.second_name,
                    email: parent.email,
                    phone: parent.phone,
                    occupation: parent.occupation,
                    address: parent.address
                },
                children
            }
        });
    } catch (error) {
        next(error);
    }
}

export async function listParentChildren(req, res, next) {
    try {
        const parent = await getParent(req);
        res.json({
            success: true,
            data: await getChildren(parent)
        });
    } catch (error) {
        next(error);
    }
}

export async function getParentChild(req, res, next) {
    try {
        const parent = await getParent(req);
        const child = await getChild(parent, req.params.studentId);
        res.json({ success: true, data: child });
    } catch (error) {
        next(error);
    }
}

export async function getChildAttendance(req, res, next) {
    try {
        const parent = await getParent(req);
        const child = await getChild(parent, req.params.studentId);

        const [records] = await pool.execute(
            `SELECT id, attendance_date, status, remarks
             FROM attendance
             WHERE student_id = ?
             ORDER BY attendance_date DESC
             LIMIT 365`,
            [child.id]
        );

        const summary = {
            present: 0,
            absent: 0,
            late: 0,
            excused: 0
        };

        for (const record of records) {
            if (Object.hasOwn(summary, record.status)) {
                summary[record.status]++;
            }
        }

        res.json({
            success: true,
            data: {
                student: child,
                summary: {
                    ...summary,
                    recordedDays: records.length
                },
                records
            }
        });
    } catch (error) {
        next(error);
    }
}

export async function getChildResults(req, res, next) {
    try {
        const parent = await getParent(req);
        const child = await getChild(parent, req.params.studentId);

        const [results] = await pool.execute(
            `SELECT er.id, er.score, er.maximum_score,
                    er.grade, er.remarks,
                    e.id AS examination_id,
                    e.name AS examination_name,
                    e.examination_type, e.term, e.academic_year,
                    sub.id AS subject_id,
                    sub.name AS subject_name,
                    sub.subject_code
             FROM exam_results er
             INNER JOIN examinations e
                ON e.id = er.examination_id
             INNER JOIN subjects sub
                ON sub.id = er.subject_id
             WHERE er.student_id = ?
             ORDER BY e.academic_year DESC,
                      e.created_at DESC, sub.name ASC`,
            [child.id]
        );

        res.json({
            success: true,
            data: { student: child, results }
        });
    } catch (error) {
        next(error);
    }
}

export async function getChildFees(req, res, next) {
    try {
        const parent = await getParent(req);
        const child = await getChild(parent, req.params.studentId);

        const [invoices] = await pool.execute(
            `SELECT i.id, i.invoice_number, i.term,
                    i.academic_year, i.description, i.amount,
                    i.due_date, i.status,
                    COALESCE(SUM(p.amount), 0) AS amount_paid,
                    GREATEST(
                        i.amount - COALESCE(SUM(p.amount), 0), 0
                    ) AS balance
             FROM fee_invoices i
             LEFT JOIN fee_payments p ON p.invoice_id = i.id
             WHERE i.student_id = ?
             GROUP BY i.id, i.invoice_number, i.term,
                      i.academic_year, i.description,
                      i.amount, i.due_date, i.status
             ORDER BY i.created_at DESC`,
            [child.id]
        );

        const [payments] = await pool.execute(
            `SELECT id, invoice_id, amount, payment_method,
                    transaction_reference, paid_at
             FROM fee_payments
             WHERE student_id = ?
             ORDER BY paid_at DESC
             LIMIT 200`,
            [child.id]
        );

        const totals = invoices.reduce((sum, invoice) => {
            sum.invoiced += Number(invoice.amount || 0);
            sum.paid += Number(invoice.amount_paid || 0);
            sum.balance += Number(invoice.balance || 0);
            return sum;
        }, { invoiced: 0, paid: 0, balance: 0 });

        res.json({
            success: true,
            data: { student: child, totals, invoices, payments }
        });
    } catch (error) {
        next(error);
    }
}

export async function getParentAnnouncements(req, res, next) {
    try {
        await getParent(req);

        const [announcements] = await pool.execute(
            `SELECT id, title, message, published_at, created_at
             FROM communications
             WHERE status = 'published'
               AND audience IN ('all', 'parents')
             ORDER BY COALESCE(published_at, created_at) DESC
             LIMIT 100`
        );

        res.json({ success: true, data: announcements });
    } catch (error) {
        next(error);
    }
}
