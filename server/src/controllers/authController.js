import AuthService from "../services/authService.js";
import LoginService from "../services/loginService.js";

export async function bootstrapAdmin(req, res, next) {
    try {
        const admin = await AuthService.bootstrapAdmin(
            req.body,
            req.ip
        );

        return res.status(201).json({
            success: true,
            message: "Initial administrator account created successfully.",
            data: admin
        });
    } catch (error) {
        next(error);
    }
}

export async function login(req, res, next) {
    try {
        const result = await LoginService.login(
            req.body,
            req.ip
        );

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            data: result
        });
    } catch (error) {
        next(error);
    }
}
