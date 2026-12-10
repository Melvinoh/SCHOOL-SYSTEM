import { Router } from "express";

import {
    parentLogin,
    parentAuthMiddleware,
    getParentProfile,
    listParentChildren,
    getParentChild,
    getChildAttendance,
    getChildResults,
    getChildFees,
    getParentAnnouncements
} from "../controllers/parentController.js";

const router = Router();

// Parent login using the four-digit code.
router.post("/auth/login", parentLogin);

// Every route below requires a parent token.
router.use(parentAuthMiddleware);

router.get("/profile", getParentProfile);
router.get("/children", listParentChildren);
router.get("/children/:studentId", getParentChild);
router.get("/children/:studentId/attendance", getChildAttendance);
router.get("/children/:studentId/results", getChildResults);
router.get("/children/:studentId/fees", getChildFees);
router.get("/announcements", getParentAnnouncements);

export default router;
