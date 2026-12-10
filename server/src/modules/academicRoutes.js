import { Router } from "express";
import pool from "../config/database.js";
import { requirePermission } from "./permissionMiddleware.js";

const router = Router();

function validDate(value) {
    return typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(value));
}

// List academic years.
router.get(
    "/years",
    requirePermission("view_academic_calendar"),
    async (req, res, next) => {
        try {
            const [years] = await pool.execute(`
                SELECT id, year_label, start_date, end_date,
                       status, closed_at, created_at
                FROM academic_years
                ORDER BY start_date DESC
            `);

            res.json({ success: true, data: years });
        } catch (error) {
            next(error);
        }
    }
);

// List terms belonging to an academic year.
router.get(
    "/years/:id/terms",
    requirePermission("view_academic_calendar"),
    async (req, res, next) => {
        try {
            const [terms] = await pool.execute(`
                SELECT t.*
                FROM academic_terms t
                WHERE t.academic_year_id = ?
                ORDER BY t.term_number
            `, [req.params.id]);

            res.json({ success: true, data: terms });
        } catch (error) {
            next(error);
        }
    }
);

// Create an academic year.
router.post(
    "/years",
    requirePermission("manage_academic_calendar"),
    async (req, res, next) => {
        try {
            const { year_label, start_date, end_date } = req.body;

            if (
                !year_label ||
                !validDate(start_date) ||
                !validDate(end_date) ||
                start_date >= end_date
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a year label and valid start and end dates."
                });
            }

            const [result] = await pool.execute(`
                INSERT INTO academic_years
                (year_label, start_date, end_date, status)
                VALUES (?, ?, ?, 'upcoming')
            `, [year_label.trim(), start_date, end_date]);

            res.status(201).json({
                success: true,
                message: "Academic year created.",
                data: { id: result.insertId }
            });
        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    success: false,
                    message: "That academic year already exists."
                });
            }
            next(error);
        }
    }
);

// Open or close an academic year.
router.put(
    "/years/:id/status",
    requirePermission("manage_academic_calendar"),
    async (req, res, next) => {
        try {
            const { status } = req.body;

            if (!["open", "closed"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Status must be open or closed."
                });
            }

            const connection = await pool.getConnection();

            try {
                await connection.beginTransaction();

                const [years] = await connection.execute(`
                    SELECT id, status
                    FROM academic_years
                    WHERE id = ?
                    FOR UPDATE
                `, [req.params.id]);

                if (!years.length) {
                    await connection.rollback();
                    return res.status(404).json({
                        success: false,
                        message: "Academic year not found."
                    });
                }

                const year = years[0];

                if (year.status === "closed") {
                    await connection.rollback();
                    return res.status(409).json({
                        success: false,
                        message: "A closed academic year cannot be reopened."
                    });
                }

                if (status === "closed") {
                    const [terms] = await connection.execute(`
                        SELECT COUNT(*) AS total,
                               SUM(status = 'completed') AS completed
                        FROM academic_terms
                        WHERE academic_year_id = ?
                    `, [req.params.id]);

                    if (
                        Number(terms[0].total) !== 3 ||
                        Number(terms[0].completed) !== 3
                    ) {
                        await connection.rollback();
                        return res.status(409).json({
                            success: false,
                            message: "The year can only close after all three terms are completed."
                        });
                    }

                    await connection.execute(`
                        UPDATE academic_years
                        SET status = 'closed', closed_at = NOW()
                        WHERE id = ?
                    `, [req.params.id]);
                } else {
                    const [existing] = await connection.execute(`
                        SELECT id FROM academic_years
                        WHERE status = 'open' AND id <> ?
                        LIMIT 1
                    `, [req.params.id]);

                    if (existing.length) {
                        await connection.rollback();
                        return res.status(409).json({
                            success: false,
                            message: "Another academic year is already open."
                        });
                    }

                    await connection.execute(`
                        UPDATE academic_years
                        SET status = 'open'
                        WHERE id = ?
                    `, [req.params.id]);
                }

                await connection.commit();

                res.json({
                    success: true,
                    message: `Academic year ${status}.`
                });
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        } catch (error) {
            next(error);
        }
    }
);

// Create a term.
router.post(
    "/years/:id/terms",
    requirePermission("manage_academic_calendar"),
    async (req, res, next) => {
        try {
            const { term_number, name, start_date, end_date } = req.body;

            if (
                ![1, 2, 3].includes(Number(term_number)) ||
                !name?.trim() ||
                !validDate(start_date) ||
                !validDate(end_date) ||
                start_date >= end_date
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Provide a valid term number, name and date range."
                });
            }

            const [years] = await pool.execute(`
                SELECT start_date, end_date, status
                FROM academic_years WHERE id = ?
            `, [req.params.id]);

            if (!years.length) {
                return res.status(404).json({
                    success: false,
                    message: "Academic year not found."
                });
            }

            const year = years[0];

            if (
                year.status === "closed" ||
                start_date < String(year.start_date).slice(0, 10) ||
                end_date > String(year.end_date).slice(0, 10)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Term dates must fall inside an open or upcoming academic year."
                });
            }

            const [result] = await pool.execute(`
                INSERT INTO academic_terms
                (academic_year_id, term_number, name, start_date, end_date)
                VALUES (?, ?, ?, ?, ?)
            `, [
                req.params.id,
                Number(term_number),
                name.trim(),
                start_date,
                end_date
            ]);

            res.status(201).json({
                success: true,
                message: "Academic term created.",
                data: { id: result.insertId }
            });
        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    success: false,
                    message: "This term number already exists for that year."
                });
            }
            next(error);
        }
    }
);

// Update a term's details or completion status.
router.put(
    "/terms/:id",
    requirePermission("manage_academic_calendar"),
    async (req, res, next) => {
        try {
            const { name, start_date, end_date, status } = req.body;

            const [terms] = await pool.execute(`
                SELECT t.*, y.start_date AS year_start,
                       y.end_date AS year_end, y.status AS year_status
                FROM academic_terms t
                INNER JOIN academic_years y ON y.id = t.academic_year_id
                WHERE t.id = ?
            `, [req.params.id]);

            if (!terms.length) {
                return res.status(404).json({
                    success: false,
                    message: "Academic term not found."
                });
            }

            const term = terms[0];

            if (term.year_status === "closed") {
                return res.status(409).json({
                    success: false,
                    message: "Terms in a closed academic year cannot be changed."
                });
            }

            const nextName = name ?? term.name;
            const nextStart = start_date ?? String(term.start_date).slice(0, 10);
            const nextEnd = end_date ?? String(term.end_date).slice(0, 10);
            const nextStatus = status ?? term.status;

            if (
                !nextName.trim() ||
                !validDate(nextStart) ||
                !validDate(nextEnd) ||
                nextStart >= nextEnd ||
                nextStart < String(term.year_start).slice(0, 10) ||
                nextEnd > String(term.year_end).slice(0, 10) ||
                !["planned", "active", "completed"].includes(nextStatus)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid term details or dates."
                });
            }

            await pool.execute(`
                UPDATE academic_terms
                SET name = ?, start_date = ?, end_date = ?, status = ?
                WHERE id = ?
            `, [nextName.trim(), nextStart, nextEnd, nextStatus, req.params.id]);

            res.json({
                success: true,
                message: "Academic term updated."
            });
        } catch (error) {
            next(error);
        }
    }
);

export default router;
