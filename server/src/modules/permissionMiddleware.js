import pool from "../config/database.js";

export function requirePermission(permissionKey) {
    return async (req, res, next) => {
        try {
            const [rows] = await pool.execute(
                `SELECT p.permission_key
                 FROM user_permissions up
                 INNER JOIN permissions p ON p.id = up.permission_id
                 WHERE up.user_id = ? AND p.permission_key = ?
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

            next();
        } catch (e) {
            next(e);
        }
    };
}
