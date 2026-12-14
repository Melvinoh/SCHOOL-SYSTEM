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

    const contentType = response.headers.get("content-type") || "";
    const responseText = await response.text();

    let result;

    try {
        result = JSON.parse(responseText);
    } catch {
        throw new Error(
            `Invalid server response. HTTP ${response.status}. ` +
            `Content-Type: ${contentType}. ` +
            `Response: ${responseText.slice(0, 300)}`
        );
    }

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
