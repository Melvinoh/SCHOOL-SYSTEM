import { Router } from "express";
import pool from "../config/database.js";

import { authMiddleware } from "../middleware/authMiddleware.js";
import { requirePermission } from "./permissionMiddleware.js";

import academicRoutes from "./academicRoutes.js";
import { createBulkTeachers } from "./teacherBulkController.js";
import timetableRoutes from "./timetableRoutes.js";
import javisRoutes from "./javisRoutes.js";

import {
    resources,
    listResource,
    getResource,
    createResource,
    updateResource,
    deleteResource,
    dashboardSummary,
    reportSummary
} from "./moduleController.js";

const router = Router();

// =====================================================
// AUTHENTICATION
// =====================================================

router.use(authMiddleware);

// =====================================================
// MODULE ROUTES
// =====================================================

router.use("/javis", javisRoutes);
router.use("/academic", academicRoutes);
router.use("/timetable", timetableRoutes);

// =====================================================
// DASHBOARD
// =====================================================

router.get(
    "/dashboard",
    requirePermission("view_reports"),
    dashboardSummary
);

router.get(
    "/reports/summary",
    requirePermission("view_reports"),
    reportSummary
);

// =====================================================
// BULK TEACHER REGISTRATION
// =====================================================

router.post(
    "/teachers/bulk",
    requirePermission("create_teachers"),
    createBulkTeachers
);

// =====================================================
// GENERIC RESOURCE ROUTES
// =====================================================

for (const [name, definition] of Object.entries(resources)) {
    const permission = definition.permission;
    const base = `/${name}`;

    // LIST
    router.get(
        base,
        requirePermission(`view_${permission}`),
        listResource(name)
    );

    // GET ONE
    router.get(
        `${base}/:id`,
        requirePermission(`view_${permission}`),
        getResource(name)
    );

    /*
     * PAYMENT SECURITY
     *
     * Payments must not be created or modified through
     * generic browser CRUD routes.
     *
     * Verified M-Pesa callbacks and approved payment
     * recording services handle payment creation.
     */

    if (name !== "payments") {

        // CREATE
        router.post(
            base,
            requirePermission(
                name === "attendance"
                    ? "create_attendance"
                    : name === "results"
                        ? "create_examinations"
                        : name === "invoices"
                            ? "create_fees"
                            : name === "communications"
                                ? "create_communication"
                                : `create_${permission}`
            ),
            createResource(name)
        );

        // UPDATE
        router.put(
            `${base}/:id`,
            requirePermission(
                name === "attendance"
                    ? "edit_attendance"
                    : name === "results"
                        ? "edit_examinations"
                        : name === "invoices"
                            ? "edit_fees"
                            : name === "communications"
                                ? "edit_communication"
                                : `edit_${permission}`
            ),
            updateResource(name)
        );

        // DELETE
        router.delete(
            `${base}/:id`,
            requirePermission(
                name === "attendance"
                    ? "delete_attendance"
                    : name === "results"
                        ? "delete_examinations"
                        : name === "invoices"
                            ? "delete_fees"
                            : name === "communications"
                                ? "delete_communication"
                                : `delete_${permission}`
            ),
            deleteResource(name)
        );
    }
}

// =====================================================
// ADMINISTRATORS
// =====================================================

// Administrator listing.
// Account creation uses the secure invitation flow.

router.get(
    "/administrators",
    requirePermission("view_administrators"),
    async (req, res, next) => {
        try {
            const [rows] = await pool.query(`
                SELECT
                    id,
                    first_name,
                    second_name,
                    email,
                    phone,
                    gender,
                    role,
                    account_status,
                    created_at,
                    (
                        id = (
                            SELECT MIN(id)
                            FROM users
                            WHERE role = 'admin'
                        )
                    ) AS is_main_admin
                FROM users
                WHERE role = 'admin'
                ORDER BY id DESC
            `);

            res.json({
                success: true,
                data: rows
            });

        } catch (error) {
            next(error);
        }
    }
);

// =====================================================
// PERMISSIONS
// =====================================================

// Permission catalogue.

router.get(
    "/permissions",
    requirePermission("manage_permissions"),
    async (req, res, next) => {
        try {
            const [rows] = await pool.query(`
                SELECT
                    id,
                    permission_key,
                    description
                FROM permissions
                ORDER BY permission_key
            `);

            res.json({
                success: true,
                data: rows
            });

        } catch (error) {
            next(error);
        }
    }
);

// View permissions assigned to a user.

router.get(
    "/permissions/user/:userId",
    requirePermission("manage_permissions"),
    async (req, res, next) => {
        try {
            const [rows] = await pool.execute(`
                SELECT
                    p.id,
                    p.permission_key,
                    p.description
                FROM user_permissions up
                INNER JOIN permissions p
                    ON p.id = up.permission_id
                WHERE up.user_id = ?
                ORDER BY p.permission_key
            `, [req.params.userId]);

            res.json({
                success: true,
                data: rows
            });

        } catch (error) {
            next(error);
        }
    }
);

// Replace a user's permission assignments.

router.put(
    "/permissions/user/:userId",
    requirePermission("manage_permissions"),
    async (req, res, next) => {

        const connection = await pool.getConnection();

        let transactionStarted = false;

        try {
            const userId = String(req.params.userId);
            const permissionKeys = req.body.permissionKeys;

            if (!/^[1-9][0-9]*$/.test(userId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user ID."
                });
            }

            if (
                !Array.isArray(permissionKeys) ||
                permissionKeys.some(
                    key => typeof key !== "string"
                ) ||
                new Set(permissionKeys).size !== permissionKeys.length
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "permissionKeys must be an array of unique permission keys."
                });
            }

            await connection.beginTransaction();
            transactionStarted = true;

            // Protect the Main Administrator.

            const [mainAdmin] = await connection.query(`
                SELECT MIN(id) AS id
                FROM users
                WHERE role = 'admin'
                FOR UPDATE
            `);

            if (
                mainAdmin.length &&
                mainAdmin[0].id !== null &&
                Number(mainAdmin[0].id) === Number(userId)
            ) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(403).json({
                    success: false,
                    code: "MAIN_ADMIN_PROTECTED",
                    message:
                        "The Main Administrator has permanent, unchangeable permissions."
                });
            }

            // Confirm target user exists.

            const [users] = await connection.execute(
                `SELECT id, role
                 FROM users
                 WHERE id = ?
                 FOR UPDATE`,
                [userId]
            );

            if (!users.length) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(404).json({
                    success: false,
                    message: "User not found."
                });
            }

            // Load available permissions.

            const [permissionRows] = await connection.query(`
                SELECT id, permission_key
                FROM permissions
            `);

            const permissionMap = new Map(
                permissionRows.map(permission => [
                    permission.permission_key,
                    permission.id
                ])
            );

            const unknown = permissionKeys.filter(
                key => !permissionMap.has(key)
            );

            if (unknown.length) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(400).json({
                    success: false,
                    message: "Unknown permission keys were supplied.",
                    errors: unknown
                });
            }

            // Administrators must retain access.

            if (
                users[0].role === "admin" &&
                permissionKeys.length === 0
            ) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(400).json({
                    success: false,
                    message:
                        "An administrator must retain at least one permission."
                });
            }

            // Replace assignments.

            await connection.execute(
                `DELETE FROM user_permissions
                 WHERE user_id = ?`,
                [userId]
            );

            for (const key of permissionKeys) {
                await connection.execute(
                    `INSERT INTO user_permissions (
                        user_id,
                        permission_id
                    ) VALUES (?, ?)`,
                    [
                        userId,
                        permissionMap.get(key)
                    ]
                );
            }

            // Audit the change.

            await connection.execute(
                `INSERT INTO audit_logs (
                    actor_user_id,
                    action_key,
                    target_user_id,
                    details,
                    ip_address
                ) VALUES (?, 'permissions_updated', ?, ?, ?)`,
                [
                    req.auth.userId,
                    userId,
                    JSON.stringify({
                        permissionKeys
                    }),
                    req.ip || null
                ]
            );

            await connection.commit();
            transactionStarted = false;

            res.json({
                success: true,
                message:
                    "User permissions updated successfully."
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
);

// =====================================================
// AUDIT LOGS
// =====================================================

router.get(
    "/audit-logs",
    requirePermission("view_audit_logs"),
    async (req, res, next) => {
        try {
            const limit = Math.min(
                Math.max(Number(req.query.limit) || 50, 1),
                200
            );

            const [rows] = await pool.query(`
                SELECT
                    a.id,
                    a.action_key,
                    a.target_user_id,
                    a.details,
                    a.ip_address,
                    a.created_at,
                    u.first_name,
                    u.second_name
                FROM audit_logs a
                LEFT JOIN users u
                    ON u.id = a.actor_user_id
                ORDER BY a.created_at DESC
                LIMIT ?
            `, [limit]);

            res.json({
                success: true,
                data: rows
            });

        } catch (error) {
            next(error);
        }
    }
);

// =====================================================
// SCHOOL SETTINGS
// =====================================================

router.get(
    "/settings",
    requirePermission("manage_school_settings"),
    async (req, res, next) => {
        try {
            const [rows] = await pool.query(`
                SELECT
                    setting_key,
                    setting_value,
                    updated_at
                FROM school_settings
                ORDER BY setting_key
            `);

            res.json({
                success: true,
                data: rows
            });

        } catch (error) {
            next(error);
        }
    }
);

router.put(
    "/settings",
    requirePermission("manage_school_settings"),
    async (req, res, next) => {
        try {
            const settings = req.body.settings;

            if (
                !settings ||
                typeof settings !== "object" ||
                Array.isArray(settings)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Supply a settings object."
                });
            }

            const entries = Object.entries(settings);

            if (entries.length > 50) {
                return res.status(400).json({
                    success: false,
                    message:
                        "A maximum of 50 settings can be updated at once."
                });
            }

            for (const [key, value] of entries) {

                if (
                    !/^[a-zA-Z0-9_.-]{1,120}$/.test(key) ||
                    (
                        typeof value !== "string" &&
                        typeof value !== "number" &&
                        typeof value !== "boolean" &&
                        value !== null
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message:
                            "Invalid setting key or value."
                    });
                }

                await pool.execute(`
                    INSERT INTO school_settings (
                        setting_key,
                        setting_value,
                        updated_by
                    )
                    VALUES (?, ?, ?)
                    ON DUPLICATE KEY UPDATE
                        setting_value = VALUES(setting_value),
                        updated_by = VALUES(updated_by)
                `, [
                    key,
                    value === null ? null : String(value),
                    req.auth.userId
                ]);
            }

            await pool.execute(`
                INSERT INTO audit_logs (
                    actor_user_id,
                    action_key,
                    details,
                    ip_address
                )
                VALUES (?, 'school_settings_updated', ?, ?)
            `, [
                req.auth.userId,
                JSON.stringify({
                    keys: entries.map(entry => entry[0])
                }),
                req.ip || null
            ]);

            res.json({
                success: true,
                message:
                    "School settings updated successfully."
            });

        } catch (error) {
            next(error);
        }
    }
);

// =====================================================
// REPORTS
// =====================================================

router.get(
    "/reports",
    requirePermission("view_reports"),
    reportSummary
);

// =====================================================
// FEES AND PAYMENTS
// =====================================================

// List invoices.

router.get(
    "/fees",
    requirePermission("view_fees"),
    listResource("invoices")
);

// List payment records.
// Read-only: payment creation is handled by verified
// payment processing services.

router.get(
    "/fees/payments",
    requirePermission("view_fees"),
    listResource("payments")
);

// Get one invoice.

router.get(
    "/fees/:id",
    requirePermission("view_fees"),
    getResource("invoices")
);

// Create invoice.

router.post(
    "/fees",
    requirePermission("create_fees"),
    createResource("invoices")
);

// Update invoice.

router.put(
    "/fees/:id",
    requirePermission("edit_fees"),
    updateResource("invoices")
);

// Delete invoice.

router.delete(
    "/fees/:id",
    requirePermission("delete_fees"),
    deleteResource("invoices")
);

// There is intentionally NO POST /fees/payments route.
// There is intentionally NO PUT or DELETE payment route.

// =====================================================
// SCHOOL SETTINGS COMPATIBILITY
// =====================================================

router.get(
    "/school-settings",
    requirePermission("manage_school_settings"),
    async (req, res, next) => {
        try {
            const [rows] = await pool.query(`
                SELECT
                    setting_key,
                    setting_value,
                    updated_at
                FROM school_settings
                ORDER BY setting_key
            `);

            res.json({
                success: true,
                data: rows
            });

        } catch (error) {
            next(error);
        }
    }
);

// =====================================================
// DEMO DATA CLEANUP
// =====================================================

// Only administrators with the required permission
// can remove specifically identified demo records.

router.post(
    "/admin/demo-data/cleanup",
    requirePermission("manage_school_settings"),
    async (req, res, next) => {

        if (req.auth.role !== "admin") {
            return res.status(403).json({
                success: false,
                message:
                    "Only administrators can remove demo data."
            });
        }

        const connection = await pool.getConnection();

        let transactionStarted = false;

        try {
            await connection.beginTransaction();
            transactionStarted = true;

            const summary = {};

            // Delete demo payments before invoices.

            const [paymentResult] = await connection.execute(`
                DELETE FROM fee_payments
                WHERE transaction_reference LIKE 'DEMO-MPESA-%'
                  AND invoice_id IN (
                      SELECT id
                      FROM fee_invoices
                      WHERE invoice_number LIKE 'DEMO-INV-2026-%'
                  )
            `);

            summary.payments = paymentResult.affectedRows;

            // Delete demo invoices.

            const [invoiceResult] = await connection.execute(`
                DELETE FROM fee_invoices
                WHERE invoice_number LIKE 'DEMO-INV-2026-%'
            `);

            summary.invoices = invoiceResult.affectedRows;

            // Delete demo students only when no real records
            // depend on them.

            const [studentResult] = await connection.execute(`
                DELETE s
                FROM students s
                WHERE s.admission_number LIKE 'DEMO-2026-%'

                  AND NOT EXISTS (
                      SELECT 1
                      FROM fee_invoices i
                      WHERE i.student_id = s.id
                  )

                  AND NOT EXISTS (
                      SELECT 1
                      FROM attendance a
                      WHERE a.student_id = s.id
                        AND (
                            a.remarks IS NULL
                            OR a.remarks <> 'Demo attendance record'
                        )
                  )

                  AND NOT EXISTS (
                      SELECT 1
                      FROM exam_results r
                      WHERE r.student_id = s.id
                        AND (
                            r.remarks IS NULL
                            OR r.remarks <> 'Demo examination result'
                        )
                  )

                  AND NOT EXISTS (
                      SELECT 1
                      FROM fee_payments fp
                      WHERE fp.student_id = s.id
                  )
            `);

            summary.students = studentResult.affectedRows;

            // Remove demo examinations only when they have
            // no examination results.

            const [examResult] = await connection.execute(`
                DELETE e
                FROM examinations e
                WHERE e.academic_year = '2026'
                  AND e.start_date = '2026-06-08'
                  AND e.end_date = '2026-06-12'
                  AND e.name IN (
                      'Term 2 Midterm Assessment',
                      'Term 3 End Term Assessment'
                  )
                  AND NOT EXISTS (
                      SELECT 1
                      FROM exam_results r
                      WHERE r.examination_id = e.id
                  )
            `);

            summary.examinations = examResult.affectedRows;

            // Remove demo subjects only when no results
            // reference them.

            const [subjectResult] = await connection.execute(`
                DELETE s
                FROM subjects s
                WHERE s.description LIKE 'Demo subject:%'
                  AND NOT EXISTS (
                      SELECT 1
                      FROM exam_results r
                      WHERE r.subject_id = s.id
                  )
            `);

            summary.subjects = subjectResult.affectedRows;

            // Remove demo teachers.

            const [teacherResult] = await connection.execute(`
                DELETE FROM teachers
                WHERE email LIKE 'demo.teacher%@example.com'
                  AND employee_number LIKE 'DEMO-T-%'
            `);

            summary.teachers = teacherResult.affectedRows;

            // Remove demo parents.

            const [parentResult] = await connection.execute(`
                DELETE FROM parents
                WHERE email LIKE 'demo.parent%@example.com'
            `);

            summary.parents = parentResult.affectedRows;

            // Remove demo staff.

            const [staffResult] = await connection.execute(`
                DELETE FROM staff
                WHERE email LIKE 'demo.staff%@example.com'
            `);

            summary.staff = staffResult.affectedRows;

            // Preserve all classes.

            summary.classes = 0;

            // Audit cleanup.

            await connection.execute(`
                INSERT INTO audit_logs (
                    actor_user_id,
                    action_key,
                    details,
                    ip_address
                )
                VALUES (?, 'demo_data_cleaned', ?, ?)
            `, [
                req.auth.userId,
                JSON.stringify(summary),
                req.ip || null
            ]);

            await connection.commit();
            transactionStarted = false;

            res.json({
                success: true,
                message:
                    "Identified demo records were removed. Administrator accounts were preserved.",
                data: summary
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
);

// =====================================================
// EXPORT ROUTER
// =====================================================

export default router;