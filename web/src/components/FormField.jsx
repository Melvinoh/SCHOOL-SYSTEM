import React from "react";

export default function FormField({ label, value, children, className = "" }) {
    const hasValue = value !== undefined && value !== null && String(value) !== "";

    return (
        <div className={`school-form-field ${hasValue ? "has-value" : ""} ${className}`}>
            {children}
            <label>{label}</label>
        </div>
    );
}
