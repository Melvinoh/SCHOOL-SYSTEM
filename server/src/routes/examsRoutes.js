import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import requirePermission from "../modules/permissionMiddleware.js";

import {
    getExamOptions,
    getExams,
    getExam,
    createExam,
    updateExam,
    deleteExam,
    getExamResults,
    saveExamResults
} from "../controllers/examsController.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/options", requirePermission("view_examinations"), getExamOptions);
router.get("/", requirePermission("view_examinations"), getExams);
router.get("/:id", requirePermission("view_examinations"), getExam);
router.post("/", requirePermission("create_examinations"), createExam);
router.put("/:id", requirePermission("edit_examinations"), updateExam);
router.delete("/:id", requirePermission("delete_examinations"), deleteExam);
router.get("/:id/results", requirePermission("view_examinations"), getExamResults);
router.post("/:id/results", requirePermission("create_examinations"), saveExamResults);

export default router;