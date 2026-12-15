import { Router } from "express";
import pool from "../config/database.js";
import { requirePermission } from "./permissionMiddleware.js";

const router = Router();

const DAYS = [
    "Monday", "Tuesday", "Wednesday", "Thursday",
    "Friday", "Saturday", "Sunday"
];

const validId = value => /^[1-9][0-9]*$/.test(String(value ?? ""));
const validTime = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value ?? ""));

const selectQuery = `
    SELECT
        t.id,
        t.class_id AS classId,
        t.subject_id AS subjectId,
        t.teacher_id AS teacherId,
        t.day_of_week AS day,
        TIME_FORMAT(t.start_time, '%H:%i') AS startTime,
        TIME_FORMAT(t.end_time, '%H:%i') AS endTime,
        t.room,
        t.academic_year AS academicYear,
        t.term,
        t.lesson_type AS lessonType,
        c.name AS className,
        s.name AS subjectName,
        s.subject_code AS subjectCode,
        CONCAT(te.first_name, ' ', te.second_name) AS teacherName
    FROM timetables t
    INNER JOIN school_classes c ON c.id = t.class_id
    INNER JOIN subjects s ON s.id = t.subject_id
    INNER JOIN teachers te ON te.id = t.teacher_id
`;

async function validateAndCheck(data, excludeId = null) {
    const {
        classId, subjectId, teacherId, day,
        startTime, endTime, room, academicYear, term
    } = data;

    if (
        !validId(classId) ||
        !validId(subjectId) ||
        !validId(teacherId) ||
        !DAYS.includes(day) ||
        !validTime(startTime) ||
        !validTime(endTime) ||
        startTime >= endTime ||
        !String(academicYear || "").trim() ||
        !String(term || "").trim()
    ) {
        return "Please provide valid class, subject, teacher, day, time, academic year and term.";
    }

    const [references] = await pool.execute(
        `SELECT
            (SELECT COUNT(*) FROM school_classes WHERE id = ? AND status = 'active') AS classExists,
            (SELECT COUNT(*) FROM subjects WHERE id = ? AND status = 'active') AS subjectExists,
            (SELECT COUNT(*) FROM teachers WHERE id = ? AND status = 'active') AS teacherExists`,
        [classId, subjectId, teacherId]
    );

    const ref = references[0];

    if (!ref.classExists || !ref.subjectExists || !ref.teacherExists) {
        return "The selected class, subject or teacher is not active or does not exist.";
    }

    let sql = `
        SELECT id, class_id, teacher_id, room
        FROM timetables
        WHERE day_of_week = ?
          AND academic_year = ?
          AND term = ?
          AND start_time < ?
          AND end_time > ?
    `;

    const params = [day, academicYear, term, endTime, startTime];

    if (excludeId) {
        sql += " AND id <> ?";
        params.push(excludeId);
    }

    const [conflicts] = await pool.execute(sql, params);

    const conflict = conflicts.find(item =>
        Number(item.class_id) === Number(classId) ||
        Number(item.teacher_id) === Number(teacherId) ||
        (
            room &&
            item.room &&
            item.room.trim().toLowerCase() === String(room).trim().toLowerCase()
        )
    );

    if (conflict) {
        if (Number(conflict.class_id) === Number(classId)) {
            return "This class already has a lesson during the selected time.";
        }

        if (Number(conflict.teacher_id) === Number(teacherId)) {
            return "This teacher is already assigned to another lesson during the selected time.";
        }

        return "This classroom is already booked during the selected time.";
    }

    return null;
}

router.get(
    "/",
    requirePermission("view_timetable"),
    async (req, res, next) => {
        try {
            const [rows] = await pool.query(
                selectQuery + `
                ORDER BY
                    FIELD(t.day_of_week,
                        'Monday','Tuesday','Wednesday','Thursday',
                        'Friday','Saturday','Sunday'
                    ),
                    t.start_time ASC`
            );

            res.json({ success: true, data: rows });
        } catch (error) {
            next(error);
        }
    }
);

router.get(
    "/options",
    requirePermission("view_timetable"),
    async (req, res, next) => {
        try {
            const [classes] = await pool.query(
                "SELECT id, name FROM school_classes WHERE status = 'active' ORDER BY name"
            );
            const [subjects] = await pool.query(
                "SELECT id, name, subject_code FROM subjects WHERE status = 'active' ORDER BY name"
            );
            const [teachers] = await pool.query(
                `SELECT id, first_name, second_name
                 FROM teachers WHERE status = 'active'
                 ORDER BY first_name, second_name`
            );

            res.json({
                success: true,
                data: { classes, subjects, teachers }
            });
        } catch (error) {
            next(error);
        }
    }
);

router.post(
    "/",
    requirePermission("create_timetable"),
    async (req, res, next) => {
        try {
            const data = req.body;
            const validationError = await validateAndCheck(data);

            if (validationError) {
                return res.status(400).json({
                    success: false,
                    message: validationError
                });
            }

            const [result] = await pool.execute(
                `INSERT INTO timetables
                (class_id, subject_id, teacher_id, day_of_week,
                 start_time, end_time, room, academic_year, term,
                 lesson_type, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    data.classId,
                    data.subjectId,
                    data.teacherId,
                    data.day,
                    data.startTime,
                    data.endTime,
                    data.room || null,
                    String(data.academicYear).trim(),
                    String(data.term).trim(),
                    data.lessonType || "lesson",
                    req.auth?.userId || null
                ]
            );

            const [rows] = await pool.execute(
                selectQuery + " WHERE t.id = ?",
                [result.insertId]
            );

            res.status(201).json({
                success: true,
                message: "Timetable lesson created successfully.",
                data: rows[0]
            });
        } catch (error) {
            next(error);
        }
    }
);

router.put(
    "/:id",
    requirePermission("edit_timetable"),
    async (req, res, next) => {
        try {
            const { id } = req.params;

            if (!validId(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid timetable ID."
                });
            }

            const [existing] = await pool.execute(
                "SELECT id FROM timetables WHERE id = ?",
                [id]
            );

            if (!existing.length) {
                return res.status(404).json({
                    success: false,
                    message: "Timetable lesson not found."
                });
            }

            const validationError = await validateAndCheck(req.body, id);

            if (validationError) {
                return res.status(400).json({
                    success: false,
                    message: validationError
                });
            }

            const data = req.body;

            await pool.execute(
                `UPDATE timetables SET
                    class_id = ?,
                    subject_id = ?,
                    teacher_id = ?,
                    day_of_week = ?,
                    start_time = ?,
                    end_time = ?,
                    room = ?,
                    academic_year = ?,
                    term = ?,
                    lesson_type = ?
                 WHERE id = ?`,
                [
                    data.classId,
                    data.subjectId,
                    data.teacherId,
                    data.day,
                    data.startTime,
                    data.endTime,
                    data.room || null,
                    String(data.academicYear).trim(),
                    String(data.term).trim(),
                    data.lessonType || "lesson",
                    id
                ]
            );

            const [rows] = await pool.execute(
                selectQuery + " WHERE t.id = ?",
                [id]
            );

            res.json({
                success: true,
                message: "Timetable lesson updated successfully.",
                data: rows[0]
            });
        } catch (error) {
            next(error);
        }
    }
);

router.delete(
    "/:id",
    requirePermission("delete_timetable"),
    async (req, res, next) => {
        try {
            if (!validId(req.params.id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid timetable ID."
                });
            }

            const [result] = await pool.execute(
                "DELETE FROM timetables WHERE id = ?",
                [req.params.id]
            );

            if (!result.affectedRows) {
                return res.status(404).json({
                    success: false,
                    message: "Timetable lesson not found."
                });
            }

            res.json({
                success: true,
                message: "Timetable lesson deleted successfully."
            });
        } catch (error) {
            next(error);
        }
    }
);

export default router;
