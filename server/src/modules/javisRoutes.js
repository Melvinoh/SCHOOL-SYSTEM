import { Router } from "express";
import { requirePermission } from "./permissionMiddleware.js";

const router = Router();

// Only administrators with this existing permission can use Javis.
router.use(requirePermission("manage_permissions"));

async function forwardToJavis(req, res, method, endpoint, body = undefined) {
    const baseUrl = (
        process.env.JAVIS_URL || "http://127.0.0.1:3001"
    ).replace(/\/+$/, "");

    const secret = process.env.JAVIS_INTERNAL_SECRET;

    if (!secret) {
        return res.status(503).json({
            success: false,
            message: "Javis internal connection is not configured."
        });
    }

    try {
        const upstream = await fetch(`${baseUrl}${endpoint}`, {
            method,
            headers: {
                "Content-Type": "application/json",
                "x-javis-internal-secret": secret,
                "x-javis-user-id": String(req.auth.userId)
            },
            ...(body === undefined
                ? {}
                : { body: JSON.stringify(body) }),
            signal: AbortSignal.timeout(120000)
        });

        const raw = await upstream.text();

        let data;

        try {
            data = JSON.parse(raw);
        } catch {
            return res.status(502).json({
                success: false,
                message: "Javis returned an invalid response. Check the AI server logs."
            });
        }

        if (!upstream.ok) {
            return res.status(upstream.status).json({
                success: false,
                message: data.error || data.message || "Javis request failed."
            });
        }

        return res.status(upstream.status).json(data);
    } catch (error) {
        console.error("Javis bridge error:", error.message);

        return res.status(
            error.name === "TimeoutError" ? 504 : 502
        ).json({
            success: false,
            message: error.name === "TimeoutError"
                ? "Javis took too long to respond."
                : "Cannot connect to the Javis AI server. Make sure it is running."
        });
    }
}

router.get("/chats", (req, res) => {
    return forwardToJavis(req, res, "GET", "/api/chats");
});

router.post("/chat", (req, res) => {
    return forwardToJavis(req, res, "POST", "/api/chat", req.body);
});

router.delete("/chats/:id", (req, res) => {
    return forwardToJavis(
        req,
        res,
        "DELETE",
        `/api/chats/${encodeURIComponent(req.params.id)}`
    );
});

export default router;
