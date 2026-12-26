
import pool from "../config/database.js";

const validId = value => /^[1-9][0-9]*$/.test(String(value));

const examFields = [
    "name",
    "examination_type",
    "term",
    "academic_year",
    "start_date",
    "end_date",
    "status"
];

const statuses = ["planned", "ongoing", "completed"];

function sendError(res, status, message) {
    return res.status(status).json({
        success: false,
        message
    });
}

function validateExam(data, creating = false) {
    const errors = [];

    if (
        (creating || data.name !== undefined) &&
        (typeof data.name !== "string" ||
            !data.name.trim() ||
            data.name.trim().length > 150)
    ) {
        errors.push("A valid examination name is required.");
    }

    if (
        (creating || data.academic_year !== undefined) &&
        (typeof data.academic_year !== "string" ||
            !/^\d{4}$/.test(data.academic_year))
    ) {
        errors.push("A valid academic year is required.");
    }

    if (
        data.status !== undefined &&
        !statuses.includes(data.status)
    ) {
        errors.push("Invalid examination status.");
    }

    for (const field of ["start_date", "end_date"]) {
        if (
            data[field] !== undefined &&
            data[field] !== null &&
            data[field] !== "" &&
            !/^\d{4}-\d{2}-\d{2}$/.test(data[field])
        ) {
            errors.push(`Invalid ${field.replace("_", " ")}.`);
        }
    }

    if (
        data.start_date &&
        data.end_date &&
        data.end_date < data.start_date
    ) {
        errors.push("End date cannot be before start date.");
    }

    return errors;
}

function getExamData(body) {
    const data = {};

    for (const field of examFields) {
        if (!Object.hasOwn(body, field)) continue;

        const value = body[field];

        if (
            value !== null &&
            typeof value === "object"
        ) {
            throw new Error(`Invalid value for ${field}.`);
        }

        data[field] = value === "" ? null : value;
    }

    return data;
}

function validateResult(item) {
    if (
        !validId(item.student_id) ||
        !validId(item.subject_id)
    ) {
        return "A valid student and subject are required.";
    }

    const score = Number(item.score);
    const maximum = Number(item.maximum_score);

    if (
        !Number.isFinite(score) ||
        !Number.isFinite(maximum) ||
        maximum <= 0 ||
        score < 0 ||
        score > maximum
    ) {
        return "Score must be between zero and the maximum score.";
    }

    if (
        item.grade !== undefined &&
        item.grade !== null &&
        typeof item.grade !== "string"
    ) {
        return "Invalid grade.";
    }

    if (
        item.remarks !== undefined &&
        item.remarks !== null &&
        typeof item.remarks !== "string"
    ) {
        return "Invalid remarks.";
    }

    return null;
}

// =====================================================
// EXAM OPTIONS
// GET /api/exams/options
// =====================================================

export async function getExamOptions(req, res, next) {
    try {
        const [classes] = await pool.query(`
            SELECT id, name, level, stream
            FROM school_classes
            WHERE status = 'active'
            ORDER BY level, name
        `);

        const [subjects] = await pool.query(`
            SELECT id, name, subject_code, school_section
            FROM subjects
            WHERE status = 'active'
            ORDER BY name
        `);

        const [students] = await pool.query(`
            SELECT
                s.id,
                s.first_name,
                s.second_name,
                s.admission_number,
                s.class_id,
                c.name AS class_name,
                c.level AS class_level,
                c.stream
            FROM students s
            LEFT JOIN school_classes c ON c.id = s.class_id
            WHERE s.status = 'active'
            ORDER BY s.first_name, s.second_name
        `);

        return res.json({
            success: true,
            data: {
                classes,
                subjects,
                students
            }
        });
    } catch (error) {
        next(error);
    }
}

// =====================================================
// LIST EXAMINATIONS
// GET /api/exams
// =====================================================

export async function getExams(req, res, next) {
    try {
        const conditions = [];
        const values = [];

        if (req.query.academic_year) {
            conditions.push("e.academic_year = ?");
            values.push(req.query.academic_year);
        }

        if (req.query.term) {
            conditions.push("e.term = ?");
            values.push(req.query.term);
        }

        if (req.query.status) {
            if (!statuses.includes(req.query.status)) {
                return sendError(res, 400, "Invalid examination status.");
            }

            conditions.push("e.status = ?");
            values.push(req.query.status);
        }

        if (req.query.search) {
            conditions.push("e.name LIKE ?");
            values.push(`%${req.query.search}%`);
        }

        const where = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        const limit = Math.min(
            Math.max(Number(req.query.limit) || 50, 1),
            200
        );

        const offset = Math.max(
            Number(req.query.offset) || 0,
            0
        );

        const [rows] = await pool.query(`
            SELECT
                e.*,
                COUNT(DISTINCT r.id) AS result_count,
                COUNT(DISTINCT r.student_id) AS students_count,
                COUNT(DISTINCT r.subject_id) AS subjects_count
            FROM examinations e
            LEFT JOIN exam_results r
                ON r.examination_id = e.id
            ${where}
            GROUP BY e.id
            ORDER BY e.created_at DESC
            LIMIT ? OFFSET ?
        `, [...values, limit, offset]);

        const [count] = await pool.query(`
            SELECT COUNT(*) AS total
            FROM examinations e
            ${where}
        `, values);

        return res.json({
            success: true,
            data: rows,
            pagination: {
                total: Number(count[0].total),
                limit,
                offset,
                returned: rows.length
            }
        });
    } catch (error) {
        next(error);
    }
}

// =====================================================
// GET ONE EXAMINATION
// GET /api/exams/:id
// =====================================================

export async function getExam(req, res, next) {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return sendError(res, 400, "Invalid examination ID.");
        }

        const [rows] = await pool.execute(`
            SELECT
                e.*,
                COUNT(DISTINCT r.id) AS result_count,
                COUNT(DISTINCT r.student_id) AS students_count
            FROM examinations e
            LEFT JOIN exam_results r
                ON r.examination_id = e.id
            WHERE e.id = ?
            GROUP BY e.id
        `, [id]);

        if (!rows.length) {
            return sendError(res, 404, "Examination not found.");
        }

        return res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        next(error);
    }
}

// =====================================================
// CREATE EXAMINATION
// POST /api/exams
// =====================================================

export async function createExam(req, res, next) {
    try {
        const data = getExamData(req.body);
        const errors = validateExam(data, true);

        if (errors.length) {
            return res.status(400).json({
                success: false,
                message: "Please correct the examination details.",
                errors
            });
        }

        const fields = Object.keys(data);
        const placeholders = fields.map(() => "?").join(", ");

        const [result] = await pool.execute(`
            INSERT INTO examinations (${fields.join(", ")})
            VALUES (${placeholders})
        `, fields.map(field => data[field]));

        const [rows] = await pool.execute(
            "SELECT * FROM examinations WHERE id = ?",
            [result.insertId]
        );

        return res.status(201).json({
            success: true,
            message: "Examination created successfully.",
            data: rows[0]
        });
    } catch (error) {
        next(error);
    }
}

// =====================================================
// UPDATE EXAMINATION
// PUT /api/exams/:id
// =====================================================

export async function updateExam(req, res, next) {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return sendError(res, 400, "Invalid examination ID.");
        }

        const data = getExamData(req.body);

        if (!Object.keys(data).length) {
            return sendError(res, 400, "No valid fields supplied.");
        }

        const errors = validateExam(data);

        if (errors.length) {
            return res.status(400).json({
                success: false,
                message: "Please correct the examination details.",
                errors
            });
        }

        const assignments = Object.keys(data)
            .map(field => `${field} = ?`)
            .join(", ");

        const [result] = await pool.execute(`
            UPDATE examinations
            SET ${assignments}
            WHERE id = ?
        `, [...Object.values(data), id]);

        if (!result.affectedRows) {
            const [existing] = await pool.execute(
                "SELECT id FROM examinations WHERE id = ?",
                [id]
            );

            if (!existing.length) {
                return sendError(res, 404, "Examination not found.");
            }
        }

        const [rows] = await pool.execute(
            "SELECT * FROM examinations WHERE id = ?",
            [id]
        );

        return res.json({
            success: true,
            message: "Examination updated successfully.",
            data: rows[0]
        });
    } catch (error) {
        next(error);
    }
}

// =====================================================
// DELETE EXAMINATION
// DELETE /api/exams/:id
// =====================================================

export async function deleteExam(req, res, next) {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return sendError(res, 400, "Invalid examination ID.");
        }

        const [result] = await pool.execute(
            "DELETE FROM examinations WHERE id = ?",
            [id]
        );

        if (!result.affectedRows) {
            return sendError(res, 404, "Examination not found.");
        }

        return res.json({
            success: true,
            message: "Examination and its associated results deleted."
        });
    } catch (error) {
        next(error);
    }
}

// =====================================================
// GET EXAM RESULTS
// GET /api/exams/:id/results
// =====================================================

export async function getExamResults(req, res, next) {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return sendError(res, 400, "Invalid examination ID.");
        }

        const [exam] = await pool.execute(
            "SELECT id, name, academic_year, term FROM examinations WHERE id = ?",
            [id]
        );

        if (!exam.length) {
            return sendError(res, 404, "Examination not found.");
        }

        const conditions = ["r.examination_id = ?"];
        const values = [id];

        if (req.query.class_id) {
            if (!validId(req.query.class_id)) {
                return sendError(res, 400, "Invalid class ID.");
            }

            conditions.push("s.class_id = ?");
            values.push(req.query.class_id);
        }

        if (req.query.subject_id) {
            if (!validId(req.query.subject_id)) {
                return sendError(res, 400, "Invalid subject ID.");
            }

            conditions.push("r.subject_id = ?");
            values.push(req.query.subject_id);
        }

        const [rows] = await pool.query(`
            SELECT
                r.*,
                s.first_name,
                s.second_name,
                s.admission_number,
                s.class_id,
                c.name AS class_name,
                c.level AS class_level,
                c.stream,
                sub.name AS subject_name,
                sub.subject_code
            FROM exam_results r
            INNER JOIN students s ON s.id = r.student_id
            LEFT JOIN school_classes c ON c.id = s.class_id
            INNER JOIN subjects sub ON sub.id = r.subject_id
            WHERE ${conditions.join(" AND ")}
            ORDER BY s.first_name, s.second_name, sub.name
        `, values);

        return res.json({
            success: true,
            examination: exam[0],
            data: rows
        });
    } catch (error) {
        next(error);
    }
}

// =====================================================
// SAVE RESULTS
// POST /api/exams/:id/results
//
// Accepts either one result or:
// { results: [...] }
// =====================================================

export async function saveExamResults(req, res, next) {
    const { id } = req.params;

    if (!validId(id)) {
        return sendError(res, 400, "Invalid examination ID.");
    }

    const input = Array.isArray(req.body.results)
        ? req.body.results
        : [req.body];

    if (!input.length || input.length > 1000) {
        return sendError(
            res,
            400,
            "Submit between 1 and 1000 examination results."
        );
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [exam] = await connection.execute(
            "SELECT id FROM examinations WHERE id = ? FOR UPDATE",
            [id]
        );

        if (!exam.length) {
            await connection.rollback();
            return sendError(res, 404, "Examination not found.");
        }

        const seen = new Set();

        for (const item of input) {
            const validationError = validateResult(item);

            if (validationError) {
                await connection.rollback();
                return sendError(res, 400, validationError);
            }

            const key = `${item.student_id}:${item.subject_id}`;

            if (seen.has(key)) {
                await connection.rollback();
                return sendError(
                    res,
                    400,
                    "Duplicate student and subject combination in submission."
                );
            }

            seen.add(key);

            const [student] = await connection.execute(
                "SELECT id FROM students WHERE id = ? AND status = 'active'",
                [item.student_id]
            );

            const [subject] = await connection.execute(
                "SELECT id FROM subjects WHERE id = ? AND status = 'active'",
                [item.subject_id]
            );

            if (!student.length || !subject.length) {
                await connection.rollback();
                return sendError(
                    res,
                    400,
                    "One or more students or subjects are invalid or inactive."
                );
            }

            await connection.execute(`
                INSERT INTO exam_results (
                    examination_id,
                    student_id,
                    subject_id,
                    score,
                    maximum_score,
                    grade,
                    remarks
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    score = VALUES(score),
                    maximum_score = VALUES(maximum_score),
                    grade = VALUES(grade),
                    remarks = VALUES(remarks)
            `, [
                id,
                item.student_id,
                item.subject_id,
                Number(item.score),
                Number(item.maximum_score),
                item.grade || null,
                item.remarks || null
            ]);
        }

        await connection.commit();

        return res.status(200).json({
            success: true,
            message: `${input.length} examination result(s) saved successfully.`,
            saved: input.length
        });
    } catch (error) {
        await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
}
