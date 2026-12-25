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

router.use(authMiddleware);

// View announcements
router.get(
    "/",
    requirePermission("view_communication"),
    getAnnouncements
);

// View one announcement
router.get(
    "/:id",
    requirePermission("view_communication"),
    getAnnouncement
);

// Create announcement
router.post(
    "/",
    requirePermission("create_communication"),
    createAnnouncement
);

// Update announcement
router.put(
    "/:id",
    requirePermission("edit_communication"),
    updateAnnouncement
);

// Delete announcement
router.delete(
    "/:id",
    requirePermission("delete_communication"),
    deleteAnnouncement
);

export default router;
