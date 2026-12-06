import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./src/config/database.js";

dotenv.config();
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message:"School Management System API is runnig"
      });
  });
const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  app.listen(PORT,"0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    });
  }
startServer();
