import { enqueueEmail } from "./emailQueue.js";

export async function sendEmail({
    to,
    subject,
    html,
    text = null
}) {
    const queued = await enqueueEmail({
        recipient: to,
        subject,
        html,
        text
    });

    return {
        success: true,
        delivered: false,
        status: "queued",
        message: "Email saved successfully and is awaiting mail server configuration.",
        emailId: queued.id,
        recipient: queued.recipient
    };
}
