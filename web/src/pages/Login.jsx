import React, { useState } from "react";
import { loginUser } from "../services/api.js";

function Login({ onSignup, onLogin }) {
    const [formData, setFormData] = useState({
        identifier: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

        setMessage("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const result = await loginUser(formData);

            if (!result.data?.token || !result.data?.user) {
                throw new Error("Login response is incomplete.");
            }

            onLogin(result.data);

        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="signup-page">
            <div className="signup-card">

                <section className="signup-brand">
                    <div className="school-logo">S</div>
                    <h1>PCEA Academy</h1>
                    <p>Excellence in Education</p>

                    <div className="brand-message">
                        <h2>Welcome back.</h2>
                        <p>
                            Sign in securely to access your
                            school management system.
                        </p>
                    </div>
                </section>

                <section className="signup-content">
                    <div className="signup-heading">
                        <h2>Welcome back</h2>
                        <p className="signup-subtitle">
                            Enter your login details to continue.
                        </p>
                    </div>

                    {message && (
                        <div
                            className={`signup-message ${messageType}`}
                            role="alert"
                        >
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-field">
                            <input
                                type="text"
                                name="identifier"
                                placeholder=" "
                                value={formData.identifier}
                                onChange={handleChange}
                                autoComplete="username"
                                required
                            />
                            <label>Email address or phone number</label>
                        </div>

                        <div className="form-field password-field">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder=" "
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                            />

                            <label>Password</label>

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                            >
                                {showPassword ? (
                                    <svg viewBox="0 0 24 24">
                                        <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                                        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4.5 10 7-.5 1.2-1.4 2.4-2.5 3.4M6.2 6.2C3.8 7.7 2.4 10 2 12c1 2.5 5 7 10 7 1 0 2-.2 2.9-.6" />
                                    </svg>
                                ) : (
                                    <svg viewBox="0 0 24 24">
                                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                )}
                            </button>
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? "Signing in..." : "Login"}
                        </button>
                    </form>

                    <p className="login-link">
                        Don't have an account?
                        <a
                            className="auth-switch"
                            onClick={onSignup}
                        >
                            Create account
                        </a>
                    </p>
                </section>
            </div>
        </div>
    );
}

export default Login;
