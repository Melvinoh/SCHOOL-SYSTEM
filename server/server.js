import express from "express";
import cors from "cors";
import dotenv from "dotenv";


import authRoutes from "./src/routes/authRoutes.js";
import javisRoutes from "./src/routes/javisRoutes.js";
import parentRoutes from "./src/routes/parentRoutes.js";
import moduleRoutes from "./src/modules/moduleRoutes.js";
import eventRoutes from "./src/modules/eventRoutes.js";
import announcementRoutes from "./src/routes/announcementRoutes.js";


import { errorMiddleware } from "./src/middleware/errorMiddleware.js";
import { connectDB } from "./src/config/database.js";
import { initializeSchema } from "./src/modules/schema.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: [
        "http://127.0.0.1:5173",
        "http://localhost:5173"
    ]
}));

app.use(express.json({ limit: "1mb" }));

// Existing authentication endpoints remain unchanged.
app.use("/api/auth", authRoutes);
app.use("/api/javis", javisRoutes);
app.use("/api/parent", parentRoutes);
app.use("/api/announcements", announcementRoutes);

// School management modules.
app.use("/api", moduleRoutes);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "School Management System API is running.",
        version: "1.0.0"
    });
});

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();
        await initializeSchema();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`School Management API running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

const currentDirectory = path.dirname(
  fileURLToPath(import.meta.url)
);

app.use(
  "/uploads/events",
  express.static(
    path.resolve(currentDirectory, "uploads/events")
  )
);

app.use("/api/events", eventRoutes);
startServer();
