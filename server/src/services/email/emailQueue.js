import pool from "../../config/database.js";

export async function enqueueEmail({
    recipient,
    subject,
    html,
    text = null
}) {
    if (
        typeof recipient !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient.trim())
    ) {
        throw new Error("A valid recipient email address is required.");
    }

    if (
        typeof subject !== "string" ||
        !subject.trim() ||
        subject.trim().length > 255
    ) {
        throw new Error("A valid email subject is required.");
    }

    if (typeof html !== "string" || !html.trim()) {
        throw new Error("Email HTML content is required.");
    }

    if (text !== null && typeof text !== "string") {
        throw new Error("Email text content must be a string or null.");
    }

    const [result] = await pool.execute(
        `INSERT INTO email_outbox
            (recipient, subject, html_body, text_body, status)
         VALUES (?, ?, ?, ?, 'queued')`,
        [
            recipient.trim().toLowerCase(),
            subject.trim(),
            html,
            text
        ]
    );

    return {
        id: result.insertId,
        recipient: recipient.trim().toLowerCase(),
        status: "queued"
    };
}
