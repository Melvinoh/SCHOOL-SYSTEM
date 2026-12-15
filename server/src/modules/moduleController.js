import pool from "../config/database.js";
import { randomUUID } from "node:crypto";
import { randomInt } from "node:crypto";

export const resources = {
    students: {
        table: "students",
        permission: "students",
        fields: [
            "first_name", "second_name", "admission_number",
            "gender", "date_of_birth", "class_id",
            "parent_name", "parent_phone", "admission_date", "status"
        ],
        required: ["first_name", "second_name", "gender"]
    },
    teachers: {
        table: "teachers",
        permission: "teachers",
        fields: [
            "first_name", "second_name", "email", "phone",
            "gender", "employee_number", "specialization", "status"
        ],
        required: ["first_name", "second_name"]
    },
    parents: {
        table: "parents",
        permission: "parents",
        fields: [
            "first_name", "second_name", "email", "phone",
            "occupation", "address", "status"
        ],
        required: ["first_name", "second_name"]
    },
    staff: {
        table: "staff",
        permission: "staff",
        fields: [
            "first_name", "second_name", "email", "phone",
            "job_title", "department", "employment_date", "status"
        ],
        required: ["first_name", "second_name", "job_title"]
    },
    classes: {
        table: "school_classes",
        permission: "classes",
        fields: ["name", "level", "stream", "capacity", "status"],
        required: ["name", "level"]
    },
    subjects: {
        table: "subjects",
        permission: "subjects",
        fields: [
            "name",
            "subject_code",
            "description",
            "school_section",
            "status"
        ],
        required: ["name", "school_section"]
    },
    attendance: {
        table: "attendance",
        permission: "attendance",
        fields: [
            "student_id", "class_id", "attendance_date",
            "status", "remarks"
        ],
        required: ["student_id", "attendance_date", "status"]
    },
    examinations: {
        table: "examinations",
        permission: "examinations",
        fields: [
            "name", "examination_type", "term", "academic_year",
            "start_date", "end_date", "status"
        ],
        required: ["name", "academic_year"]
    },
    results: {
        table: "exam_results",
        permission: "examinations",
        fields: [
            "examination_id", "student_id", "subject_id",
            "score", "maximum_score", "grade", "remarks"
        ],
        required: [
            "examination_id", "student_id", "subject_id",
            "score", "maximum_score"
        ]
    },
    invoices: {
        table: "fee_invoices",
        permission: "fees",
        fields: [
            "student_id", "invoice_number", "term", "academic_year",
            "description", "amount", "due_date", "status"
        ],
        required: ["student_id", "invoice_number", "academic_year", "amount"]
    },
    payments: {
        table: "fee_payments",
        permission: "fees",
        fields: [
            "invoice_id", "student_id", "amount",
            "payment_method", "transaction_reference", "paid_at"
        ],
        required: ["invoice_id", "student_id", "amount"]
    },
    communications: {
        table: "communications",
        permission: "communication",
        fields: ["title", "message", "audience", "status"],
        required: ["title", "message", "audience"]
    }
};

function error(message, statusCode, code) {
    const e = new Error(message);
    e.statusCode = statusCode;
    e.code = code;
    return e;
}

function validId(value) {
    return /^[1-9][0-9]*$/.test(String(value));
}

function cleanData(body, definition, creating = false) {
    const data = {};

    for (const field of definition.fields) {
        if (Object.prototype.hasOwnProperty.call(body, field)) {
            const value = body[field];

            if (
                value !== null &&
                typeof value === "object"
            ) {
                throw error(`Invalid value for ${field}.`, 400, "INVALID_FIELD");
            }

            data[field] = value === "" ? null : value;
        }
    }

    if (creating) {
        const missing = definition.required.filter(
            field => data[field] === undefined ||
                data[field] === null
        );

        if (missing.length) {
            throw error(
                `Required fields missing: ${missing.join(", ")}`,
                400,
                "REQUIRED_FIELDS_MISSING"
            );
        }
    }

    if (!Object.keys(data).length) {
        throw error("No valid fields were supplied.", 400, "NO_VALID_FIELDS");
    }

    return data;
}

async function recordAudit(req, action, table, id, details = {}) {
    try {
        await pool.execute(
            `INSERT INTO audit_logs
             (actor_user_id, action_key, details, ip_address)
             VALUES (?, ?, ?, ?)`,
            [
                req.auth.userId,
                action,
                JSON.stringify({ table, recordId: id, ...details }),
                req.ip || null
            ]
        );
    } catch (e) {
        console.error("Audit recording failed:", e.message);
    }
}

export function listResource(name) {
    return async (req, res, next) => {
        try {
            const definition = resources[name];
            const limit = Math.min(
                Math.max(Number(req.query.limit) || 50, 1),
                200
            );
            const offset = Math.max(Number(req.query.offset) || 0, 0);

            const [rows] = await pool.query(
                `SELECT * FROM ${definition.table}
                 ORDER BY id DESC LIMIT ? OFFSET ?`,
                [limit, offset]
            );

            return res.json({
                success: true,
                data: rows,
                pagination: { limit, offset, returned: rows.length }
            });
        } catch (e) {
            next(e);
        }
    };
}

export function getResource(name) {
    return async (req, res, next) => {
        try {
            if (!validId(req.params.id)) {
                throw error("Invalid record ID.", 400, "INVALID_ID");
            }

            const definition = resources[name];
            const [rows] = await pool.execute(
                `SELECT * FROM ${definition.table} WHERE id = ? LIMIT 1`,
                [req.params.id]
            );

            if (!rows.length) {
                throw error("Record not found.", 404, "NOT_FOUND");
            }

            return res.json({ success: true, data: rows[0] });
        } catch (e) {
            next(e);
        }
    };
}

export function createResource(name) {
    return async (req, res, next) => {
        try {
            const definition = resources[name];
            const data = cleanData(req.body, definition, true);

            if (name === "attendance") {
                data.marked_by = req.auth.userId;
            }

            if (name === "payments") {
                data.received_by = req.auth.userId;
            }

            if (name === "communications") {
                data.created_by = req.auth.userId;
                if (data.status === "published") {
                    data.published_at = new Date();
                }
            }

            let recordId;

            if (name === "students") {
                // Never accept an admission number submitted by the browser.
                delete data.admission_number;

                const connection = await pool.getConnection();
                let transactionStarted = false;

                try {
                    await connection.beginTransaction();
                    transactionStarted = true;

                    // A temporary unique value allows the database to assign the ID.
                    const temporaryNumber = `PENDING-${randomUUID()}`;
                    const columns = ["admission_number", ...Object.keys(data)];
                    const placeholders = columns.map(() => "?").join(", ");
                    const values = [temporaryNumber, ...Object.keys(data).map(key => data[key])];

                    const [result] = await connection.execute(
                        `INSERT INTO students (${columns.join(", ")})
                         VALUES (${placeholders})`,
                        values
                    );

                    recordId = result.insertId;

                    const year = new Date().getFullYear();
                    const admissionNumber =
                        `ADM-${year}-${String(recordId).padStart(5, "0")}`;

                    await connection.execute(
                        "UPDATE students SET admission_number = ? WHERE id = ?",
                        [admissionNumber, recordId]
                    );

                    await connection.commit();
                    transactionStarted = false;

                    data.admission_number = admissionNumber;
                } catch (e) {
                    if (transactionStarted) {
                        await connection.rollback();
                    }
                    throw e;
                } finally {
                    connection.release();
                }
            } else if (name === "parents") {
                // Generate a unique four-digit parent code on the server.
                const connection = await pool.getConnection();
                let created = false;
                let lastError = null;

                try {
                    for (let attempt = 0; attempt < 30; attempt++) {
                        let transactionStarted = false;

                        try {
                            await connection.beginTransaction();
                            transactionStarted = true;

                            const columns = Object.keys(data);
                            const placeholders = columns.map(() => "?").join(", ");
                            const values = columns.map(key => data[key]);

                            const [result] = await connection.execute(
                                `INSERT INTO parents (${columns.join(", ")})
                                 VALUES (${placeholders})`,
                                values
                            );

                            recordId = result.insertId;

                            const parentCode = String(randomInt(0, 10000)).padStart(4, "0");

                            await connection.execute(
                                "UPDATE parents SET parent_code = ? WHERE id = ?",
                                [parentCode, recordId]
                            );

                            await connection.commit();
                            transactionStarted = false;

                            data.parent_code = parentCode;
                            created = true;
                            break;
                        } catch (e) {
                            if (transactionStarted) {
                                await connection.rollback();
                            }

                            if (e.code === "ER_DUP_ENTRY") {
                                lastError = e;
                                continue;
                            }

                            throw e;
                        }
                    }

                    if (!created) {
                        throw error(
                            "Unable to generate a unique parent code. Please try again.",
                            503,
                            "PARENT_CODE_GENERATION_FAILED"
                        );
                    }
                } finally {
                    connection.release();
                }
            } else if (name === "teachers") {
                // The administration number is generated by the server.
                // Ignore any number submitted by the browser.
                delete data.employee_number;

                const connection = await pool.getConnection();
                let transactionStarted = false;

                try {
                    await connection.beginTransaction();
                    transactionStarted = true;

                    const columns = Object.keys(data);
                    const placeholders = columns.map(() => "?").join(", ");
                    const values = columns.map(key => data[key]);

                    const [result] = await connection.execute(
                        `INSERT INTO teachers (${columns.join(", ")})
                         VALUES (${placeholders})`,
                        values
                    );

                    recordId = result.insertId;

                    const year = new Date().getFullYear();
                    const employeeNumber =
                        `TCH-${year}-${String(recordId).padStart(5, "0")}`;

                    await connection.execute(
                        "UPDATE teachers SET employee_number = ? WHERE id = ?",
                        [employeeNumber, recordId]
                    );

                    await connection.commit();
                    transactionStarted = false;

                    data.employee_number = employeeNumber;
                } catch (e) {
                    if (transactionStarted) {
                        await connection.rollback();
                    }
                    throw e;
                } finally {
                    connection.release();
                }
            } else {
                const columns = Object.keys(data);
                const placeholders = columns.map(() => "?").join(", ");
                const values = columns.map(key => data[key]);

                const [result] = await pool.execute(
                    `INSERT INTO ${definition.table}
                     (${columns.join(", ")})
                     VALUES (${placeholders})`,
                    values
                );

                recordId = result.insertId;
            }

            await recordAudit(req, `${name}_created`, definition.table, recordId);

            return res.status(201).json({
                success: true,
                message: name === "teachers"
                    ? "Teacher registered and administration number generated."
                    : name === "parents"
                        ? "Parent registered and four-digit code generated."
                        : "Record created successfully.",
                data: { id: recordId, ...data }
            });
        } catch (e) {
            next(e);
        }
    };
}

export function updateResource(name) {
    return async (req, res, next) => {
        try {
            if (!validId(req.params.id)) {
                throw error("Invalid record ID.", 400, "INVALID_ID");
            }

            const definition = resources[name];
            const data = cleanData(req.body, definition);

            // Admission numbers are permanent once assigned.
            if (name === "students") {
                delete data.admission_number;
            }

            const columns = Object.keys(data);
            const assignments = columns.map(key => `${key} = ?`).join(", ");
            const values = columns.map(key => data[key]);

            const [result] = await pool.execute(
                `UPDATE ${definition.table}
                 SET ${assignments} WHERE id = ?`,
                [...values, req.params.id]
            );

            if (!result.affectedRows) {
                const [existing] = await pool.execute(
                    `SELECT id FROM ${definition.table} WHERE id = ?`,
                    [req.params.id]
                );

                if (!existing.length) {
                    throw error("Record not found.", 404, "NOT_FOUND");
                }
            }

            await recordAudit(req, `${name}_updated`, definition.table, req.params.id);

            return res.json({
                success: true,
                message: "Record updated successfully."
            });
        } catch (e) {
            next(e);
        }
    };
}

export function deleteResource(name) {
    return async (req, res, next) => {
        try {
            if (!validId(req.params.id)) {
                throw error("Invalid record ID.", 400, "INVALID_ID");
            }

            const definition = resources[name];

            await recordAudit(req, `${name}_deleted`, definition.table, req.params.id);

            const [result] = await pool.execute(
                `DELETE FROM ${definition.table} WHERE id = ?`,
                [req.params.id]
            );

            if (!result.affectedRows) {
                throw error("Record not found.", 404, "NOT_FOUND");
            }

            return res.json({
                success: true,
                message: "Record deleted successfully."
            });
        } catch (e) {
            next(e);
        }
    };
}

export async function dashboardSummary(req, res, next) {
    try {
        const count = async table => {
            const [rows] = await pool.query(
                `SELECT COUNT(*) AS total FROM ${table}`
            );
            return Number(rows[0].total);
        };

        const [
            students,
            teachers,
            parents,
            staff,
            classes,
            attendance,
            invoices,
            payments
        ] = await Promise.all([
            count("students"),
            count("teachers"),
            count("parents"),
            count("staff"),
            count("school_classes"),
            count("attendance"),
            count("fee_invoices"),
            count("fee_payments")
        ]);

        const [activities] = await pool.query(`
            SELECT
                a.id,
                a.action_key,
                a.details,
                a.created_at,
                u.first_name,
                u.second_name
            FROM audit_logs a
            LEFT JOIN users u ON u.id = a.actor_user_id
            ORDER BY a.created_at DESC
            LIMIT 10
        `);

        return res.json({
            success: true,
            data: {
                totals: {
                    students,
                    teachers,
                    parents,
                    staff,
                    classes,
                    attendanceRecords: attendance,
                    invoices,
                    payments
                },
                recentActivities: activities
            }
        });
    } catch (e) {
        next(e);
    }
}

export async function reportSummary(req, res, next) {
    try {
        const [studentsByClass] = await pool.query(`
            SELECT c.id, c.name, COUNT(s.id) AS total
            FROM school_classes c
            LEFT JOIN students s ON s.class_id = c.id
            GROUP BY c.id, c.name
            ORDER BY c.id
        `);

        const [genderSummary] = await pool.query(`
            SELECT gender, COUNT(*) AS total
            FROM students
            GROUP BY gender
        `);

        const [attendanceSummary] = await pool.query(`
            SELECT status, COUNT(*) AS total
            FROM attendance
            GROUP BY status
        `);

        const [attendanceTrend] = await pool.query(`
            SELECT
                DATE_FORMAT(attendance_date, '%Y-%m') AS month,
                COUNT(*) AS total,
                SUM(status = 'present') AS present,
                SUM(status = 'absent') AS absent,
                SUM(status = 'late') AS late,
                SUM(status = 'excused') AS excused
            FROM attendance
            WHERE attendance_date >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
            GROUP BY DATE_FORMAT(attendance_date, '%Y-%m')
            ORDER BY month
        `);

        const [feeSummary] = await pool.query(`
            SELECT status, COUNT(*) AS invoices,
                   COALESCE(SUM(amount), 0) AS amount
            FROM fee_invoices
            GROUP BY status
        `);

        const [feeTotals] = await pool.query(`
            SELECT
                COALESCE((
                    SELECT SUM(amount)
                    FROM fee_invoices
                    WHERE status != 'cancelled'
                ), 0) AS invoiced,
                COALESCE((
                    SELECT SUM(fp.amount)
                    FROM fee_payments fp
                    INNER JOIN fee_invoices fi ON fi.id = fp.invoice_id
                    WHERE fi.status != 'cancelled'
                ), 0) AS received
        `);

        const totalInvoiced = Number(feeTotals[0].invoiced || 0);
        const totalReceived = Number(feeTotals[0].received || 0);

        return res.json({
            success: true,
            data: {
                studentsByClass,
                genderSummary,
                attendanceSummary,
                attendanceTrend,
                feeSummary,
                totalPaymentsReceived: totalReceived,
                feeTotals: {
                    invoiced: totalInvoiced,
                    received: totalReceived,
                    outstanding: Math.max(0, totalInvoiced - totalReceived)
                }
            }
        });
    } catch (e) {
        next(e);
    }
}
