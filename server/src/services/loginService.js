import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";

function createError(message, statusCode, code) {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    return error;
}

class LoginService {
    static async login(data, ipAddress) {
        const identifier = String(data.identifier || "").trim();
        const password = data.password;

        if (!identifier || typeof password !== "string" || !password) {
            throw createError(
                "Please enter your email or phone number and password.",
                400,
                "MISSING_CREDENTIALS"
            );
        }

        // Normalize email addresses, while preserving phone number formatting.
        const emailOrPhone = identifier.includes("@")
            ? identifier.toLowerCase()
            : identifier;

        // Find the account using either email or phone number.
        const [users] = await pool.execute(
            `SELECT
                id,
                first_name,
                second_name,
                email,
                phone,
                gender,
                password_hash,
                role,
                account_status
             FROM users
             WHERE email = ? OR phone = ?
             LIMIT 1`,
            [emailOrPhone, emailOrPhone]
        );

        const user = users[0];

        // Do not reveal whether an email or phone number exists.
        if (!user) {
            throw createError(
                "Invalid email/phone number or password.",
                401,
                "INVALID_CREDENTIALS"
            );
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            throw createError(
                "Invalid email/phone number or password.",
                401,
                "INVALID_CREDENTIALS"
            );
        }

        // Only active accounts can log in.
        if (user.account_status !== "active") {
            throw createError(
                "Your account is not active. Please contact the administrator.",
                403,
                "ACCOUNT_NOT_ACTIVE"
            );
        }

        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            throw createError(
                "Login service is not configured.",
                500,
                "JWT_NOT_CONFIGURED"
            );
        }

        // Load the permissions assigned to this user.
        const [permissionRows] = await pool.execute(
            `SELECT p.permission_key
             FROM user_permissions up
             INNER JOIN permissions p
                ON p.id = up.permission_id
             WHERE up.user_id = ?`,
            [user.id]
        );

        const permissions = permissionRows.map(
            row => row.permission_key
        );

        // Create a signed login token.
        const token = jwt.sign(
            { role: user.role },
            jwtSecret,
            {
                subject: String(user.id),
                expiresIn: "8h",
                issuer: "school-system",
                audience: "school-system-clients"
            }
        );

        // Record successful login without allowing audit failure
        // to prevent an otherwise valid login.
        try {
            await pool.execute(
                `INSERT INTO audit_logs (
                    actor_user_id,
                    action_key,
                    target_user_id,
                    details,
                    ip_address
                )
                VALUES (?, ?, ?, ?, ?)`,
                [
                    user.id,
                    "user_login",
                    user.id,
                    JSON.stringify({ role: user.role }),
                    ipAddress || null
                ]
            );
        } catch (auditError) {
            console.error("Login audit recording failed:", auditError.message);
        }

        return {
            token,
            tokenType: "Bearer",
            expiresIn: "8h",
            user: {
                id: user.id,
                firstName: user.first_name,
                secondName: user.second_name,
                email: user.email,
                phone: user.phone,
                gender: user.gender,
                role: user.role,
                accountStatus: user.account_status,
                permissions
            }
        };
    }
}

export default LoginService;
