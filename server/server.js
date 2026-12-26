
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Existing routes
import authRoutes from "./src/routes/authRoutes.js";
import javisRoutes from "./src/routes/javisRoutes.js";
import parentRoutes from "./src/routes/parentRoutes.js";
import announcementRoutes from "./src/routes/announcementRoutes.js";
import examsRoutes from "./src/routes/examsRoutes.js";

// Existing modules
import moduleRoutes from "./src/modules/moduleRoutes.js";
import eventRoutes from "./src/modules/eventRoutes.js";

// Middleware and database
import { errorMiddleware } from "./src/middleware/errorMiddleware.js";
import { connectDB } from "./src/config/database.js";
import { initializeSchema } from "./src/modules/schema.js";

dotenv.config();

const app = express();

const currentDirectory = path.dirname(
    fileURLToPath(import.meta.url)
);

// =====================================================
// APPLICATION CONFIGURATION
// =====================================================

app.use(cors({
    origin: [
        "http://127.0.0.1:5173",
        "http://localhost:5173"
    ],
    credentials: true
}));

app.use(express.json({ limit: "1mb" }));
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
        path.resolve(currentDirectory, "uploads/events")
    )
);

// =====================================================
// AUTHENTICATION ROUTES
// =====================================================

app.use("/api/auth", authRoutes);

// =====================================================
// AI ASSISTANT ROUTES
// =====================================================

app.use("/api/javis", javisRoutes);

// =====================================================
// PARENT APP ROUTES
// =====================================================

app.use("/api/parent", parentRoutes);

// =====================================================
// ANNOUNCEMENT ROUTES
// =====================================================

app.use("/api/announcements", announcementRoutes);

// =====================================================
// EVENT ROUTES
// =====================================================

app.use("/api/events", eventRoutes);

// =====================================================
// EXAMINATION ROUTES
// =====================================================

app.use("/api/exams", examsRoutes);

// =====================================================
// SCHOOL MANAGEMENT MODULES
// =====================================================

app.use("/api", moduleRoutes);

// =====================================================
// API HEALTH CHECK
// =====================================================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "School Management System API is running.",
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
// SERVER STARTUP
// =====================================================

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();

        await initializeSchema();

        app.listen(PORT, "0.0.0.0", () => {
            console.log("-------------------------------------");
            console.log("SCHOOL MANAGEMENT SYSTEM");
            console.log("-------------------------------------");
            console.log(`Server running on port ${PORT}`);
            console.log(`API: http://localhost:${PORT}`);
            console.log(`Exams: http://localhost:${PORT}/api/exams`);
            console.log("-------------------------------------");
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

startServer();
