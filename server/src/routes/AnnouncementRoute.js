
import { Router } from "express";

import { authMiddleware } from "../middleware/authMiddleware.js";
import { requirePermission } from "../modules/permissionMiddleware.js";

import {
    getAnnouncements,
    getAnnouncement,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
} from "../controllers/AnnouncementController.js";

const router = Router();

// All announcement routes require authentication.
router.use(authMiddleware);

// =============================================
// GET ALL ANNOUNCEMENTS
// GET /api/announcements
// =============================================
router.get(
    "/",
    requirePermission("view_communication"),
    getAnnouncements
);

// =============================================
// GET SINGLE ANNOUNCEMENT
// GET /api/announcements/:id
// =============================================
router.get(
    "/:id",
    requirePermission("view_communication"),
    getAnnouncement
);

// =============================================
// CREATE ANNOUNCEMENT
// POST /api/announcements
// =============================================
router.post(
    "/",
    requirePermission("create_communication"),
    createAnnouncement
);

// =============================================
// UPDATE ANNOUNCEMENT
// PUT /api/announcements/:id
// =============================================
router.put(
    "/:id",
    requirePermission("edit_communication"),
    updateAnnouncement
);

// =============================================
// DELETE ANNOUNCEMENT
// DELETE /api/announcements/:id
// =============================================
router.delete(
    "/:id",
    requirePermission("delete_communication"),
    deleteAnnouncement
);

export default router;
