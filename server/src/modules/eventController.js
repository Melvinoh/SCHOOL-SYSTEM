
import pool from "../config/database.js";

import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

import {
  mkdir,
  rename,
  unlink,
} from "node:fs/promises";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

const uploadsDirectory = path.resolve(
  currentDirectory,
  "../../uploads/events"
);

const PUBLIC_UPLOAD_PATH = "/uploads/events";

const ALLOWED_GROUPS = [
  "all",
  "students",
  "teachers",
  "parents",
  "staff",
  "administrators",
];

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
  });
}

function getUserId(req) {
  return (
    req.user?.id ??
    req.user?.user_id ??
    req.user?.userId ??
    null
  );
}

function normalizeDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString().slice(0, 10);
}

async function saveEventFile(file) {
  if (!file?.path) return null;

  await mkdir(uploadsDirectory, {
    recursive: true,
  });

  const extension = path.extname(file.originalname).toLowerCase();

  const filename = `${randomUUID()}${extension}`;

  const destination = path.join(
    uploadsDirectory,
    filename
  );

  await rename(file.path, destination);

  return `${PUBLIC_UPLOAD_PATH}/${filename}`;
}

async function removeUploadedFile(filePath) {
  if (!filePath) return;

  try {
    const filename = path.basename(filePath);

    await unlink(
      path.join(uploadsDirectory, filename)
    );
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Event file cleanup failed:", error);
    }
  }
}

async function removeTemporaryFile(file) {
  if (!file?.path) return;

  try {
    await unlink(file.path);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Temporary file cleanup failed:", error);
    }
  }
}

/*
|--------------------------------------------------------------------------
| CREATE EVENT
|--------------------------------------------------------------------------
*/

export async function createEvent(req, res) {
  let savedFileUrl = null;

  try {
    const {
      title,
      description,
      location,
      targetGroup,
      date,
      time,
      expireyDate,
    } = req.body;

    const userId = getUserId(req);

    if (!userId) {
      await removeTemporaryFile(req.file);

      return sendError(
        res,
        401,
        "You must be logged in to create an event."
      );
    }

    if (!title?.trim()) {
      await removeTemporaryFile(req.file);

      return sendError(
        res,
        400,
        "Event title is required."
      );
    }

    if (!date) {
      await removeTemporaryFile(req.file);

      return sendError(
        res,
        400,
        "Event date is required."
      );
    }

    const eventDate = normalizeDate(date);
    const expiryDate = normalizeDate(expireyDate);

    if (!eventDate) {
      await removeTemporaryFile(req.file);

      return sendError(
        res,
        400,
        "Please provide a valid event date."
      );
    }

    if (expireyDate && !expiryDate) {
      await removeTemporaryFile(req.file);

      return sendError(
        res,
        400,
        "Please provide a valid expiry date."
      );
    }

    if (expiryDate && expiryDate < eventDate) {
      await removeTemporaryFile(req.file);

      return sendError(
        res,
        400,
        "Expiry date cannot be before the event date."
      );
    }

    const group = (targetGroup || "all")
      .toLowerCase()
      .trim();

    if (!ALLOWED_GROUPS.includes(group)) {
      await removeTemporaryFile(req.file);

      return sendError(
        res,
        400,
        "Invalid event target group."
      );
    }

    if (
      req.file &&
      !ALLOWED_MIME_TYPES.includes(req.file.mimetype)
    ) {
      await removeTemporaryFile(req.file);

      return sendError(
        res,
        400,
        "Only JPG, PNG, WEBP and PDF files are allowed."
      );
    }

    if (req.file) {
      savedFileUrl = await saveEventFile(req.file);
    }

    const sql = `
      INSERT INTO events (
        title,
        description,
        location,
        targetGroup,
        date,
        time,
        expireyDate,
        fileUrl,
        createdBy,
        createdAt
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    const values = [
      title.trim(),
      description?.trim() || null,
      location?.trim() || null,
      group,
      eventDate,
      time || null,
      expiryDate,
      savedFileUrl,
      userId,
    ];

    const [result] = await pool.execute(sql, values);

    return res.status(201).json({
      success: true,
      message: "Event created successfully.",
      event: {
        event_id: result.insertId,
        title: title.trim(),
        description: description?.trim() || null,
        location: location?.trim() || null,
        targetGroup: group,
        date: eventDate,
        time: time || null,
        expireyDate: expiryDate,
        fileUrl: savedFileUrl,
        createdBy: userId,
      },
    });

  } catch (error) {
    console.error("Create event error:", error);

    if (savedFileUrl) {
      await removeUploadedFile(savedFileUrl);
    }

    await removeTemporaryFile(req.file);

    return sendError(
      res,
      500,
      "Failed to create event."
    );
  }
}

/*
|--------------------------------------------------------------------------
| GET ALL EVENTS
|--------------------------------------------------------------------------
*/

export async function getAllEvents(req, res) {
  try {
    const sql = `
      SELECT *
      FROM events
      ORDER BY date DESC, event_id DESC
    `;

    const [events] = await pool.execute(sql);

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });

  } catch (error) {
    console.error("Get events error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve events."
    );
  }
}

/*
|--------------------------------------------------------------------------
| GET SINGLE EVENT
|--------------------------------------------------------------------------
*/

export async function getEvent(req, res) {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return sendError(
        res,
        400,
        "Invalid event ID."
      );
    }

    const sql = `
      SELECT *
      FROM events
      WHERE event_id = ?
      LIMIT 1
    `;

    const [events] = await pool.execute(sql, [id]);

    if (events.length === 0) {
      return sendError(
        res,
        404,
        "Event not found."
      );
    }

    return res.status(200).json({
      success: true,
      event: events[0],
    });

  } catch (error) {
    console.error("Get event error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve event."
    );
  }
}

/*
|--------------------------------------------------------------------------
| DELETE EVENT
|--------------------------------------------------------------------------
*/

export async function deleteEvent(req, res) {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return sendError(
        res,
        400,
        "Invalid event ID."
      );
    }

    const [events] = await pool.execute(
      `
        SELECT event_id, fileUrl
        FROM events
        WHERE event_id = ?
        LIMIT 1
      `,
      [id]
    );

    if (events.length === 0) {
      return sendError(
        res,
        404,
        "Event not found."
      );
    }

    const event = events[0];

    await pool.execute(
      "DELETE FROM events WHERE event_id = ?",
      [id]
    );

    if (event.fileUrl) {
      await removeUploadedFile(event.fileUrl);
    }

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully.",
    });

  } catch (error) {
    console.error("Delete event error:", error);

    return sendError(
      res,
      500,
      "Failed to delete event."
    );
  }
}
