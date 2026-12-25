import fs from "fs/promises";
import pool from "../config/database.js";

const uploadEventFile = async (file) => {
    if (!file?.path) return null;

    try {
        const result = await pool.uploader.upload(file.path, {
            folder: "events",
            resource_type: "auto",
            public_id: file.originalname
                .split(".")[0]
                .replace(/\s+/g, "_")
                .replace(/[^a-zA-Z0-9_-]/g, "")
        });

        return result.secure_url;
    } finally {
        await fs.unlink(file.path).catch(() => {});
    }
};

export const createEvent = async (req, res) => {
    try {
        const {
            title,
            description,
            location,
            date,
            expireyDate,
            time,
            targetGroup
        } = req.body;

        if (!title || !date || !time || !location || !targetGroup) {
            return res.status(400).json({
                message: "Title, date, time, location and target audience are required."
            });
        }

        const fileUrl = await uploadEventFile(req.file);

        const sql = `
            INSERT INTO events (
                title
                description,
                location,
                targetGroup ,
                date,
                time,
                expireyDate,
                fileUrl,
                createdBy,
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?,?)
        `;

        const values = [
            title,
            description,
            location,
            targetGroup,
            date,
            time,
            expireyDate,
            fileUrl
        ];

        const [event] = await pool.execute(sql, values);

        return res.status(201).json({
            message: "Event created successfully",
            event
        });
    } catch (error) {
        console.error("Error creating event:", error);

        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
};

export const getAllEvents = async (req, res) => {
    try {
        const sql = `
            SELECT *
            FROM events
            ORDER BY createdAt DESC
        `;

        const [events] = await pool.execute(sql);

        if (!events) {
              return res.status(404).json({
                  message: "Event not found"
              });
        }


        return res.status(200).json({
            message: "Events retrieved successfully",
            events
        });
    } catch (error) {
        console.error("Error retrieving events:", error);

        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
};

export const getEventById = async (req, res) => {

  const {eventID} = req.params.id 
    try {
        const sql = `
            SELECT *
            FROM events
            WHERE eventID = ?
        `;

        const event = await pool.execute(sql, [eventID]);


        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        return res.status(200).json({
            message: "Event retrieved successfully",
            event
        });
    } catch (error) {
        console.error("Error retrieving event:", error);

        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
};

export const updateEvent = async (req, res) => {
    try {
        const sql = `
            SELECT *
            FROM events
            WHERE eventID = ?
        `;

        const event = await pool.execute(sql, [eventID]);


        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (event.createdBy !== req.user.userID) {
            return res.status(403).json({
                message: "You can only update events you created."
            });
        }

        const {
            title,
            description,
            location,
            date,
            expireyDate,
            time,
            targetGroup
        } = req.body;

        if (!title || !date || !time || !location || !targetGroup) {
              return res.status(400).json({
                  message: "Title, date, time, location and target audience are required."
              });
        }

        
        if (req.file) {
            event.fileUrl = await uploadEventFile(req.file);
        }

        await event.save();

        return res.status(200).json({
            message: "Event updated successfully",
            event
        });
    } catch (error) {
        console.error("Error updating event:", error);

        if (req.file?.path) {
            await fs.unlink(req.file.path).catch(() => {});
        }

        return res.status(500).json({
            message: "An error occurred while updating the event",
            error: error.message
        });
    }
};

export const deleteEvent = async (req, res) => {
    try {
        const event = await Events.findOne({
            where: { eventID: req.params.id }
        });

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        await event.destroy();

        return res.status(200).json({
            message: "Event deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting event:", error);

        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
};
export default eventController;