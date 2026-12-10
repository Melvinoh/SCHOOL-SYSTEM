
export function errorMiddleware(err, req, res, next) {
const statusCode = err.statusCode || 500;
    // Log unexpected server errors
    if (statusCode >= 500) {
        console.error("SERVER ERROR:", err);
    }

    return res.status(statusCode).json({
        success: false,

        message:
            statusCode === 500
                ? "Internal server error"
                : err.message,

        code: err.code || "INTERNAL_SERVER_ERROR",

        ...(err.details
            ? { errors: err.details }
            : {})
    });
}
