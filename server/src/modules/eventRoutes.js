
import { Router } from "express";

import { requirePermission } from "./permissionMiddleware.js";
import upload from "../config/eventUpload.js";

import {
  createEvent,
  getAllEvents,
  getEvent,
  deleteEvent,
} from "./eventController.js";

const router = Router();

router.get(
  "/",
  requirePermission("view_event"),
  getAllEvents
);

router.get(
  "/:id",
  requirePermission("view_event"),
  getEvent
);

router.post(
  "/",
  requirePermission("create_event"),
  upload.single("file"),
  createEvent
);

router.delete(
  "/:id",
  requirePermission("delete_event"),
  deleteEvent
);

export default router;
