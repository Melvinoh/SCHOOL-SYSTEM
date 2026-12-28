
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// =====================================================
// LOAD ENVIRONMENT VARIABLES
// =====================================================

dotenv.config();

// =====================================================
// EXISTING ROUTES
// =====================================================

import authRoutes from "./src/routes/authRoutes.js";
import javisRoutes from "./src/routes/javisRoutes.js";
import parentRoutes from "./src/routes/parentRoutes.js";
import announcementRoutes from "./src/routes/announcementRoutes.js";
import examsRoutes from "./src/routes/examsRoutes.js";
import mpesaCallbackRoutes from "./src/routes/mpesaCallbackRoutes.js";

// =====================================================
// EXISTING MODULES
// =====================================================

import moduleRoutes from "./src/modules/moduleRoutes.js";
import eventRoutes from "./src/modules/eventRoutes.js";

// =====================================================
// MIDDLEWARE AND DATABASE
// =====================================================

import { errorMiddleware } from "./src/middleware/errorMiddleware.js";
import { connectDB } from "./src/config/database.js";
import { initializeSchema } from "./src/modules/schema.js";

// =====================================================
// APPLICATION CONFIGURATION
// =====================================================

const app = express();

const currentDirectory = path.dirname(
    fileURLToPath(import.meta.url)
);

const PORT = process.env.PORT || 5000;

// =====================================================
// M-PESA CALLBACK CONFIGURATION
// =====================================================

const callbackToken = String(
    process.env.MPESA_CALLBACK_TOKEN || ""
).trim();

if (!/^[A-Za-z0-9_-]{32,128}$/.test(callbackToken)) {
    throw new Error(
        "Invalid MPESA_CALLBACK_TOKEN. Configure a secret containing 32-128 URL-safe characters in server/.env."
    );
}

// =====================================================
// CORS CONFIGURATION
// =====================================================

app.use(cors({
    origin: [
        "http://127.0.0.1:5173",
        "http://localhost:5173"
    ],
    credentials: true
}));

// =====================================================
// REQUEST BODY PARSING
// =====================================================

app.use(express.json({
    limit: "1mb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "1mb"
}));

// =====================================================
// STATIC FILES
// =====================================================

app.use(
    "/uploads/events",
    express.static(
        path.resolve(
            currentDirectory,
            "uploads/events"
        )
    )
);

// =====================================================
// PUBLIC M-PESA C2B CALLBACK ROUTES
//
// IMPORTANT:
// These routes MUST be registered before moduleRoutes.
// Safaricom does not send our school JWT token.
// =====================================================

app.use(
    `/api/payments/c2b/${callbackToken}`,
    mpesaCallbackRoutes
);

// =====================================================
// AUTHENTICATION ROUTES
// =====================================================

app.use(
    "/api/auth",
    authRoutes
);

// =====================================================
// JAVIS AI ROUTES
// =====================================================

app.use(
    "/api/javis",
    javisRoutes
);

// =====================================================
// PARENT APP ROUTES
// =====================================================

app.use(
    "/api/parent",
    parentRoutes
);

// =====================================================
// ANNOUNCEMENT ROUTES
// =====================================================

app.use(
    "/api/announcements",
    announcementRoutes
);

// =====================================================
// EVENT ROUTES
// =====================================================

app.use(
    "/api/events",
    eventRoutes
);

// =====================================================
// EXAMINATION ROUTES
// =====================================================

app.use(
    "/api/exams",
    examsRoutes
);

// =====================================================
// SCHOOL MANAGEMENT MODULE ROUTES
//
// These routes may require authentication.
// Keep them AFTER the public M-Pesa callback.
// =====================================================

app.use(
    "/api",
    moduleRoutes
);

// =====================================================
// API HEALTH CHECK
// =====================================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "PCEA Academy School Management System API is running.",
        version: "1.0.0"
    });
});

// =====================================================
// 404 HANDLER
// =====================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================

app.use(errorMiddleware);

// =====================================================
// START SERVER
// =====================================================

async function startServer() {
    try {
        console.log("-------------------------------------");
        console.log("STARTING PCEA ACADEMY SCHOOL SYSTEM");
        console.log("-------------------------------------");

        // Connect to MariaDB
        await connectDB();

        console.log("Database connected successfully");

        // Initialize database tables
        await initializeSchema();

        console.log("Database schema initialized");

        // Start HTTP server
        app.listen(PORT, "0.0.0.0", () => {
            console.log("-------------------------------------");
            console.log("PCEA ACADEMY SCHOOL MANAGEMENT SYSTEM");
            console.log("-------------------------------------");

            console.log(`Server running on port ${PORT}`);
            console.log(`API: http://localhost:${PORT}`);

            console.log(
                "M-Pesa C2B callback routes registered"
            );

            console.log("-------------------------------------");
        });

    } catch (error) {
        console.error("-------------------------------------");
        console.error("SERVER STARTUP FAILED");
        console.error("-------------------------------------");

        console.error(error);

        process.exit(1);
    }
}

startServer();
