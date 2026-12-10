
export function validatePublicSignup(data) {
    const errors = {};

    // First name
    if (
        typeof data.firstName !== "string" ||
        data.firstName.trim().length < 2 ||
        data.firstName.trim().length > 100
    ) {
        errors.firstName = "First name must contain 2-100 characters";
    }

    // Second name
    if (
        typeof data.secondName !== "string" ||
        data.secondName.trim().length < 2 ||
        data.secondName.trim().length > 100
    ) {
        errors.secondName = "Second name must contain 2-100 characters";
    }

    // Email
    const email =
        typeof data.email === "string"
            ? data.email.trim().toLowerCase()
            : "";

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email.length > 255 || !emailPattern.test(email)) {
        errors.email = "Please provide a valid email address";
    }

    // Phone
    const phone =
        typeof data.phone === "string"
            ? data.phone.trim()
            : "";

    const phonePattern = /^\+?[0-9\s()-]{7,20}$/;

    if (!phonePattern.test(phone)) {
        errors.phone = "Please provide a valid phone number";
    }

    // Gender
    const allowedGenders = ["Male", "Female", "Other"];

    if (!allowedGenders.includes(data.gender)) {
        errors.gender = "Please select a valid gender";
    }

    // Password
    if (
        typeof data.password !== "string" ||
        data.password.length < 12 ||
        data.password.length > 128
    ) {
        errors.password =
            "Password must contain between 12 and 128 characters";
    }

    // Confirm password
    if (
        typeof data.password !== "string" ||
        typeof data.confirmPassword !== "string" ||
        data.password !== data.confirmPassword
    ) {
        errors.confirmPassword = "Passwords do not match";
    }

    // Public signup cannot choose a role
    if (Object.hasOwn(data, "role")) {
        errors.role = "Account role is assigned by the server";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
        data: {
            firstName:
                typeof data.firstName === "string"
                    ? data.firstName.trim()
                    : "",

            secondName:
                typeof data.secondName === "string"
                    ? data.secondName.trim()
                    : "",

            email,
            phone,
            gender: data.gender
        }
    };
}
