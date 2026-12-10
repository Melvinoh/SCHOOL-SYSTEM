const API_URL = `${window.location.protocol}//${window.location.hostname}:5000/api`;

async function request(endpoint, options = {}) {
    const token = localStorage.getItem("school_token");

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    });

    const result = await response.json().catch(() => ({
        success: false,
        message: "The server returned an invalid response."
    }));

    if (!response.ok || result.success === false) {
        throw new Error(result.message || `Request failed (${response.status}).`);
    }

    return result;
}

export function apiRequest(endpoint, options = {}) {
    return request(endpoint, options);
}

export async function signupUser(formData) {
    return request("/auth/bootstrap", {
        method: "POST",
        body: JSON.stringify(formData)
    });
}

export async function loginUser(formData) {
    return request("/auth/login", {
        method: "POST",
        body: JSON.stringify(formData)
    });
}
