
import pool from "../config/database.js";

export function requirePermission(permissionKey) {
    return async (req, res, next) => {
        try {
            // The first administrator is the permanent Main Administrator.
            const [mainAdmin] = await pool.execute(
                `SELECT id
                 FROM users
                 WHERE role = 'admin'
                 ORDER BY id ASC
                 LIMIT 1`
            );

            if (
                mainAdmin.length &&
                Number(mainAdmin[0].id) === Number(req.auth.userId)
            ) {
                return next();
            }

            // Check the user's assigned permissions.
            const [rows] = await pool.execute(
                `SELECT p.permission_key
                 FROM user_permissions up
                 INNER JOIN permissions p
                    ON p.id = up.permission_id
                 WHERE up.user_id = ?
                   AND p.permission_key = ?
                 LIMIT 1`,
                [req.auth.userId, permissionKey]
            );

            if (!rows.length) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have permission to perform this action.",
                    code: "PERMISSION_DENIED",
                    requiredPermission: permissionKey
                });
            }

            return next();

        } catch (error) {
            return next(error);
        }
    };
}
