
import pool from "../config/database.js";

const TABLE = "Announcements";

const allowedGroups = [
    "all",
    "students",
    "parents",
    "teachers",
    "staff"
];

const allowedFields = [
    "title",
    "description",
    "targetGroup",
    "Date",
    "Time",
    "expireyDate",
    "fileUrl"
];

function validId(value) {
    return /^[1-9][0-9]*$/.test(String(value));
}

function validateAnnouncement(data, creating = false) {
    const errors = [];

    if (creating || data.title !== undefined) {
        if (
            typeof data.title !== "string" ||
            !data.title.trim() ||
            data.title.trim().length > 150
        ) {
            errors.push("A valid title is required (maximum 150 characters).");
        }
    }

    if (creating || data.description !== undefined) {
        if (
            typeof data.description !== "string" ||
            !data.description.trim()
        ) {
            errors.push("Announcement description is required.");
        }
    }

    if (creating || data.Date !== undefined) {
        if (
            typeof data.Date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data.Date)
        ) {
            errors.push("A valid announcement date (YYYY-MM-DD) is required.");
        }
    }

    if (
        data.targetGroup !== undefined &&
        !allowedGroups.includes(data.targetGroup)
    ) {
        errors.push("Invalid announcement target group.");
    }

    if (
        data.Time !== undefined &&
        data.Time !== null &&
        data.Time !== "" &&
        !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(data.Time)
    ) {
        errors.push("Invalid announcement time.");
    }

    if (
        data.expireyDate !== undefined &&
        data.expireyDate !== null &&
        data.expireyDate !== "" &&
        !/^\d{4}-\d{2}-\d{2}$/.test(data.expireyDate)
    ) {
        errors.push("Invalid expiry date.");
    }

    if (
        data.fileUrl !== undefined &&
        data.fileUrl !== null &&
        typeof data.fileUrl !== "string"
    ) {
        errors.push("Invalid file URL.");
    }

    return errors;
}

function getAnnouncementData(body) {
    const data = {};

    for (const field of allowedFields) {
        if (Object.prototype.hasOwnProperty.call(body, field)) {
            const value = body[field];

            if (
                value !== null &&
                typeof value === "object"
            ) {
                throw new Error(`Invalid value for ${field}.`);
            }

            data[field] = value === "" ? null : value;
        }
    }

    return data;
}

function getUserId(req) {
    return req.auth?.userId ?? null;
}

// =============================================
// GET ALL ANNOUNCEMENTS
// GET /api/announcements
// =============================================

export async function getAnnouncements(req, res, next) {
    try {
        const limit = Math.min(
            Math.max(Number(req.query.limit) || 50, 1),
            200
        );

        const offset = Math.max(
            Number(req.query.offset) || 0,
            0
        );

        const conditions = [];
        const values = [];

        if (req.query.targetGroup) {
            if (!allowedGroups.includes(req.query.targetGroup)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid target group."
                });
            }

            conditions.push("targetGroup = ?");
            values.push(req.query.targetGroup);
        }

        if (req.query.date) {
            conditions.push("Date = ?");
            values.push(req.query.date);
        }

        if (req.query.search) {
            conditions.push(
                "(title LIKE ? OR description LIKE ? OR location LIKE ?)"
            );

            // The Announcements table does not contain location.
            conditions.pop();
            conditions.push("(title LIKE ? OR description LIKE ?)");

            const search = `%${req.query.search}%`;
            values.push(search, search);
        }

        const where = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        const [rows] = await pool.query(
            `SELECT *
             FROM ${TABLE}
             ${where}
             ORDER BY Date DESC, Time DESC, AnnouncementID DESC
             LIMIT ? OFFSET ?`,
            [...values, limit, offset]
        );

        const [countRows] = await pool.query(
            `SELECT COUNT(*) AS total
             FROM ${TABLE}
             ${where}`,
            values
        );

        return res.json({
            success: true,
            data: rows,
            pagination: {
                total: Number(countRows[0].total),
                limit,
                offset,
                returned: rows.length
            }
        });
    } catch (error) {
        next(error);
    }
}

// =============================================
// GET SINGLE ANNOUNCEMENT
// GET /api/announcements/:id
// =============================================

export async function getAnnouncement(req, res, next) {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid announcement ID."
            });
        }

        const [rows] = await pool.execute(
            `SELECT *
             FROM ${TABLE}
             WHERE AnnouncementID = ?
             LIMIT 1`,
            [id]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Announcement not found."
            });
        }

        return res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        next(error);
    }
}

// =============================================
// CREATE ANNOUNCEMENT
// POST /api/announcements
// =============================================

export async function createAnnouncement(req, res, next) {
    try {
        const data = getAnnouncementData(req.body);

        const errors = validateAnnouncement(data, true);

        if (errors.length) {
            return res.status(400).json({
                success: false,
                message: "Please correct the announcement details.",
                errors
            });
        }

        const columns = Object.keys(data);

        const placeholders = columns
            .map(() => "?")
            .join(", ");

        const values = columns.map(field => data[field]);

        const [result] = await pool.execute(
            `INSERT INTO ${TABLE}
             (${columns.join(", ")}, createdBy)
             VALUES (${placeholders}, ?)`,
            [...values, getUserId(req)]
        );

        const [rows] = await pool.execute(
            `SELECT *
             FROM ${TABLE}
             WHERE AnnouncementID = ?`,
            [result.insertId]
        );

        return res.status(201).json({
            success: true,
            message: "Announcement created successfully.",
            data: rows[0]
        });
    } catch (error) {
        next(error);
    }
}

// =============================================
// UPDATE ANNOUNCEMENT
// PUT /api/announcements/:id
// =============================================

export async function updateAnnouncement(req, res, next) {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid announcement ID."
            });
        }

        const data = getAnnouncementData(req.body);

        if (!Object.keys(data).length) {
            return res.status(400).json({
                success: false,
                message: "No valid announcement fields supplied."
            });
        }

        const errors = validateAnnouncement(data);

        if (errors.length) {
            return res.status(400).json({
                success: false,
                message: "Please correct the announcement details.",
                errors
            });
        }

        const assignments = Object.keys(data)
            .map(field => `${field} = ?`)
            .join(", ");

        const values = Object.values(data);

        const [result] = await pool.execute(
            `UPDATE ${TABLE}
             SET ${assignments}
             WHERE AnnouncementID = ?`,
            [...values, id]
        );

        if (!result.affectedRows) {
            const [existing] = await pool.execute(
                `SELECT AnnouncementID
                 FROM ${TABLE}
                 WHERE AnnouncementID = ?`,
                [id]
            );

            if (!existing.length) {
                return res.status(404).json({
                    success: false,
                    message: "Announcement not found."
                });
            }
        }

        const [rows] = await pool.execute(
            `SELECT *
             FROM ${TABLE}
             WHERE AnnouncementID = ?`,
            [id]
        );

        return res.json({
            success: true,
            message: "Announcement updated successfully.",
            data: rows[0]
        });
    } catch (error) {
        next(error);
    }
}

// =============================================
// DELETE ANNOUNCEMENT
// DELETE /api/announcements/:id
// =============================================

export async function deleteAnnouncement(req, res, next) {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid announcement ID."
            });
        }

        const [result] = await pool.execute(
            `DELETE FROM ${TABLE}
             WHERE AnnouncementID = ?`,
            [id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Announcement not found."
            });
        }

        return res.json({
            success: true,
            message: "Announcement deleted successfully."
        });
    } catch (error) {
        next(error);
    }
}
