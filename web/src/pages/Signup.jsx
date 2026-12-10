
import React, { useState } from "react";
import { signupUser } from "../services/api.js";

function Signup({ onLogin }) {
    const initialFormData = {
        firstName: "",
        secondName: "",
        email: "",
        phone: "",
        gender: "",
        password: "",
        confirmPassword: "",
        invitationCode: ""
    };

    const [formData, setFormData] = useState(initialFormData);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

        setMessage("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setMessage("");
        setMessageType("");

        if (formData.password !== formData.confirmPassword) {
            setMessage("Your passwords do not match.");
            setMessageType("error");
            return;
        }

        if (formData.password.length < 12) {
            setMessage("Password must contain at least 12 characters.");
            setMessageType("error");
            return;
        }

        if (!formData.invitationCode.trim()) {
            setMessage("Please enter your initial invitation code.");
            setMessageType("error");
            return;
        }

        setLoading(true);

        try {
            const result = await signupUser(formData);

            setMessage(
                result.message || "Administrator account created successfully."
            );

            setMessageType("success");

            setFormData(initialFormData);
            setShowPassword(false);
            setShowConfirmPassword(false);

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

                {/* LEFT BRANDING PANEL */}
                <section className="signup-brand">
                    <div className="school-logo">S</div>

                    <h1>PCEA Academy</h1>
                    <p>Excellence in Education</p>

                    <div className="brand-message">
                        <h2>
                            Welcome to a better learning experience.
                        </h2>

                        <p>
                            Connect with your school community
                            through one secure platform.
                        </p>
                    </div>
                </section>

                {/* RIGHT SIGNUP PANEL */}
                <section className="signup-content">

                    <div className="signup-heading">
                        <h2>Create administrator account</h2>

                        <p className="signup-subtitle">
                            Enter your details to set up your school system.
                        </p>
                    </div>

                    {/* SERVER RESPONSE MESSAGE */}
                    {message && (
                        <div
                            className={`signup-message ${messageType}`}
                            role="alert"
                        >
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        {/* NAMES */}
                        <div className="form-row">

                            <div className="form-field">
                                <input
                                    type="text"
                                    name="firstName"
                                    placeholder=" "
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    autoComplete="given-name"
                                    required
                                />
                                <label>First name</label>
                            </div>

                            <div className="form-field">
                                <input
                                    type="text"
                                    name="secondName"
                                    placeholder=" "
                                    value={formData.secondName}
                                    onChange={handleChange}
                                    autoComplete="family-name"
                                    required
                                />
                                <label>Second name</label>
                            </div>

                        </div>

                        {/* EMAIL */}
                        <div className="form-field">
                            <input
                                type="email"
                                name="email"
                                placeholder=" "
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />
                            <label>Email address</label>
                        </div>

                        {/* PHONE */}
                        <div className="form-field">
                            <input
                                type="tel"
                                name="phone"
                                placeholder=" "
                                value={formData.phone}
                                onChange={handleChange}
                                autoComplete="tel"
                                required
                            />
                            <label>Phone number</label>
                        </div>

                        {/* GENDER */}
                        <div className="form-field">
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                required
                            >
                                <option value="" disabled>
                                    Select gender
                                </option>

                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        {/* INITIAL INVITATION CODE */}
                        <div className="form-field">
                            <input
                                type="text"
                                name="invitationCode"
                                placeholder=" "
                                value={formData.invitationCode}
                                onChange={handleChange}
                                autoComplete="off"
                                required
                            />
                            <label>Initial invitation code</label>
                        </div>

                        {/* PASSWORD */}
                        <div className="form-field password-field">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder=" "
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={12}
                                required
                            />

                            <label>Password</label>

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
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

                        {/* CONFIRM PASSWORD */}
                        <div className="form-field password-field">
                            <input
                                type={
                                    showConfirmPassword
                                        ? "text"
                                        : "password"
                                }
                                name="confirmPassword"
                                placeholder=" "
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={12}
                                required
                            />

                            <label>Confirm password</label>

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowConfirmPassword(
                                        !showConfirmPassword
                                    )
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? "Hide confirm password"
                                        : "Show confirm password"
                                }
                            >
                                {showConfirmPassword ? (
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

                        {/* SUBMIT */}
                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating account..."
                                : "Create Administrator Account"}
                        </button>

                    </form>

                    <p className="login-link">
                       Already have an account?
                       <a type="link"  onClick={onLogin}className="auth-switch" >Login </a>
                    </p>

                </section>
            </div>
        </div>
    );
}

export default Signup;
