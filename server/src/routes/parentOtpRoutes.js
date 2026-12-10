import { Router } from "express";
import {
    requestParentOtp,
    verifyParentOtp
} from "../controllers/parentOtpController.js";

const router = Router();

router.post("/request", requestParentOtp);
router.post("/verify", verifyParentOtp);

export default router;
