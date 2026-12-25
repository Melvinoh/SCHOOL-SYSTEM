import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication required.",
            code: "TOKEN_MISSING"
        });
    }

    const token = authorization.slice(7).trim();

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication token is missing.",
            code: "TOKEN_MISSING"
        });
    }

    try {
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT secret is not configured.");
        }

        const decoded = jwt.verify(token, secret, {
            issuer: "school-system",
            audience: "school-system-clients"
        });

        req.auth = {
            userId: decoded.sub,
            role: decoded.role
        };

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Your session is invalid or has expired. Please log in again.",
            code: "INVALID_OR_EXPIRED_TOKEN"
        });
    }
}
export default authMiddleware;