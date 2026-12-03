const TOKEN_KEY = "tb_token";
const API_BASE = import.meta.env.VITE_API_URL || "https://ticketbooking-project.onrender.com";

export const apiRequest = async (endpoint, options = {}) => {
    const token = localStorage.getItem(TOKEN_KEY);

    const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
    };

    const response = await fetch(`${API_BASE}/api${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
};
