
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { validatePublicSignup } from "../utils/validators.js";
import pool from "../config/database.js";

const BOOTSTRAP_LOCK = "school_system_initial_admin_bootstrap";

function createError(message, statusCode, code) {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    return error;
}

function safeCodeMatch(submittedCode, expectedCode) {
    const submitted = Buffer.from(submittedCode, "utf8");
    const expected = Buffer.from(expectedCode, "utf8");

    if (submitted.length !== expected.length) {
        return false;
    }

    return crypto.timingSafeEqual(submitted, expected);
}

class AuthService {
    static async bootstrapAdmin(data, ipAddress) {
        // Validate the normal account fields.
        const validation = validatePublicSignup(data);

        if (!validation.isValid) {
            throw createError(
                "Please correct the registration information.",
                400,
                "VALIDATION_ERROR"
            );
        }

        const {
            firstName,
            secondName,
            email,
            phone,
            gender
        } = validation.data;

        const password = data.password;
        const submittedCode = String(data.invitationCode || "").trim();
        const expectedCode = process.env.INITIAL_ADMIN_INVITATION_CODE;

        if (!expectedCode) {
            throw createError(
                "Initial administrator registration is not configured.",
                500,
                "BOOTSTRAP_NOT_CONFIGURED"
            );
        }

        if (!submittedCode || !safeCodeMatch(submittedCode, expectedCode)) {
            throw createError(
                "The initial administrator invitation code is invalid.",
                400,
                "INVALID_INVITATION_CODE"
            );
        }

        if (Buffer.byteLength(password, "utf8") > 72) {
            throw createError(
                "Password is too long. Please use a shorter password.",
                400,
                "PASSWORD_TOO_LONG"
            );
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const connection = await pool.getConnection();

        let lockAcquired = false;
        let transactionStarted = false;

        try {
            // Serialize bootstrap attempts to prevent two initial admins.
            const [lockRows] = await connection.query(
                "SELECT GET_LOCK(?, 10) AS acquired",
                [BOOTSTRAP_LOCK]
            );

            if (Number(lockRows[0].acquired) !== 1) {
                throw createError(
                    "Administrator registration is busy. Please try again.",
                    503,
                    "BOOTSTRAP_BUSY"
                );
            }

            lockAcquired = true;

            await connection.beginTransaction();
            transactionStarted = true;

            // The presence of any administrator permanently closes bootstrap.
            const [admins] = await connection.execute(
                "SELECT id FROM users WHERE role = 'admin' LIMIT 1"
            );

            if (admins.length > 0) {
                throw createError(
                    "Initial administrator registration has already been completed.",
                    403,
                    "BOOTSTRAP_CLOSED"
                );
            }

            // Check duplicate account details.
            const [existing] = await connection.execute(
                `SELECT id FROM users
                 WHERE email = ? OR phone = ?
                 LIMIT 1`,
                [email, phone]
            );

            if (existing.length > 0) {
                throw createError(
                    "An account with these details already exists.",
                    409,
                    "ACCOUNT_ALREADY_EXISTS"
                );
            }

            // Create the first active administrator.
            const [insertResult] = await connection.execute(
                `INSERT INTO users (
                    first_name,
                    second_name,
                    email,
                    phone,
                    gender,
                    password_hash,
                    role,
                    account_status
                )
                VALUES (?, ?, ?, ?, ?, ?, 'admin', 'active')`,
                [
                    firstName,
                    secondName,
                    email,
                    phone,
                    gender,
                    passwordHash
                ]
            );

            const adminId = insertResult.insertId;

            // Grant every permission currently registered in the database.
            const [permissionResult] = await connection.execute(
                `INSERT INTO user_permissions (user_id, permission_id, granted_at)
                 SELECT ?, id, NOW()
                 FROM permissions`,
                [adminId]
            );

            if (permissionResult.affectedRows === 0) {
                throw createError(
                    "No permissions are configured for the administrator.",
                    500,
                    "PERMISSIONS_NOT_CONFIGURED"
                );
            }

            // Record the initial administrator creation.
            await connection.execute(
                `INSERT INTO audit_logs (
                    actor_user_id,
                    action_key,
                    target_user_id,
                    details,
                    ip_address
                )
                VALUES (?, ?, ?, ?, ?)`,
                [
                    adminId,
                    "initial_admin_created",
                    adminId,
                    JSON.stringify({
                        email,
                        permissionsGranted: permissionResult.affectedRows
                    }),
                    ipAddress || null
                ]
            );

            await connection.commit();
            transactionStarted = false;

            return {
                id: adminId,
                firstName,
                secondName,
                email,
                phone,
                gender,
                role: "admin",
                accountStatus: "active",
                permissionsGranted: permissionResult.affectedRows
            };

        } catch (error) {
            if (transactionStarted) {
                await connection.rollback();
            }

            if (error.code === "ER_DUP_ENTRY") {
                throw createError(
                    "An account with these details already exists.",
                    409,
                    "ACCOUNT_ALREADY_EXISTS"
                );
            }

            throw error;

        } finally {
            if (lockAcquired) {
                try {
                    await connection.query(
                        "SELECT RELEASE_LOCK(?)",
                        [BOOTSTRAP_LOCK]
                    );
                } catch (releaseError) {
                    console.error(
                        "Could not release bootstrap lock:",
                        releaseError.message
                    );
                }
            }

            connection.release();
        }
    }
}

export default AuthService;
