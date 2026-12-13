import pool from "../config/database.js";

const allowedGenders = new Set(["Male", "Female", "Other"]);
const allowedStatuses = new Set(["active", "inactive"]);

function validationError(message) {
    const error = new Error(message);
    error.statusCode = 400;
    error.code = "INVALID_TEACHER_BATCH";
    return error;
}

export async function createBulkTeachers(req, res, next) {
    const input = req.body?.teachers;

    if (!Array.isArray(input) || input.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Supply a non-empty teachers array."
        });
    }

    if (input.length > 100) {
        return res.status(400).json({
            success: false,
            message: "A maximum of 100 teachers can be created per batch."
        });
    }

    const teachers = [];

    try {
        for (let index = 0; index < input.length; index++) {
            const item = input[index];

            if (!item || typeof item !== "object" || Array.isArray(item)) {
                throw validationError(`Teacher row ${index + 1} is invalid.`);
            }

            const firstName = String(item.first_name || "").trim();
            const secondName = String(item.second_name || "").trim();

            if (!firstName || !secondName) {
                throw validationError(
                    `First name and second name are required on row ${index + 1}.`
                );
            }

            if (firstName.length > 100 || secondName.length > 100) {
                throw validationError(`A name is too long on row ${index + 1}.`);
            }

            const email = item.email ? String(item.email).trim() : null;
            const phone = item.phone ? String(item.phone).trim() : null;
            const gender = item.gender ? String(item.gender).trim() : null;
            const specialization = item.specialization
                ? String(item.specialization).trim()
                : null;
            const status = item.status
                ? String(item.status).trim().toLowerCase()
                : "active";

            if (email && email.length > 255) {
                throw validationError(`Email is too long on row ${index + 1}.`);
            }

            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                throw validationError(`Invalid email address on row ${index + 1}.`);
            }

            if (phone && phone.length > 20) {
                throw validationError(`Phone number is too long on row ${index + 1}.`);
            }

            if (gender && !allowedGenders.has(gender)) {
                throw validationError(`Invalid gender on row ${index + 1}.`);
            }

            if (!allowedStatuses.has(status)) {
                throw validationError(`Invalid employment status on row ${index + 1}.`);
            }

            if (specialization && specialization.length > 150) {
                throw validationError(`Specialization is too long on row ${index + 1}.`);
            }

            teachers.push({
                first_name: firstName,
                second_name: secondName,
                email,
                phone,
                gender,
                specialization,
                status
            });
        }
    } catch (error) {
        return res.status(error.statusCode || 400).json({
            success: false,
            message: error.message
        });
    }

    const connection = await pool.getConnection();
    let transactionStarted = false;

    try {
        await connection.beginTransaction();
        transactionStarted = true;

        const created = [];
        const year = new Date().getFullYear();

        for (const teacher of teachers) {
            const [result] = await connection.execute(
                `INSERT INTO teachers
                 (first_name, second_name, email, phone, gender,
                  specialization, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    teacher.first_name,
                    teacher.second_name,
                    teacher.email,
                    teacher.phone,
                    teacher.gender,
                    teacher.specialization,
                    teacher.status
                ]
            );

            const employeeNumber =
                `TCH-${year}-${String(result.insertId).padStart(5, "0")}`;

            await connection.execute(
                "UPDATE teachers SET employee_number = ? WHERE id = ?",
                [employeeNumber, result.insertId]
            );

            created.push({
                id: result.insertId,
                ...teacher,
                employee_number: employeeNumber
            });
        }

        await connection.execute(
            `INSERT INTO audit_logs
             (actor_user_id, action_key, details, ip_address)
             VALUES (?, 'teachers_bulk_created', ?, ?)`,
            [
                req.auth.userId,
                JSON.stringify({
                    count: created.length,
                    teacherIds: created.map(teacher => teacher.id)
                }),
                req.ip || null
            ]
        );

        await connection.commit();
        transactionStarted = false;

        return res.status(201).json({
            success: true,
            message: `${created.length} teachers registered successfully.`,
            data: {
                count: created.length,
                created
            }
        });
    } catch (error) {
        if (transactionStarted) {
            await connection.rollback();
        }

        next(error);
    } finally {
        connection.release();
    }
}
