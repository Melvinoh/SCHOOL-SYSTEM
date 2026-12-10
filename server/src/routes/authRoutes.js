import { Router } from "express";
import {
    bootstrapAdmin,
    login
} from "../controllers/authController.js";

const router = Router();

// One-time initial administrator registration.
router.post("/bootstrap", bootstrapAdmin);

// Login using email or phone number and password.
router.post("/login", login);

export default router;
