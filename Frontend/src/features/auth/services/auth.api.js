import axios from "axios";

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api`,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

export async function register({ username, email, password }) {
    try {
        const response = await api.post("/auth/register", {
            username,
            email,
            password
        });

        return response.data;
    } catch (err) {
        console.error(
            "Register error:",
            err.response?.data || err.message
        );

        throw err;
    }
}

export async function login({ email, password }) {
    try {
        const response = await api.post("/auth/login", {
            email,
            password
        });

        return response.data;
    } catch (err) {
        console.error(
            "Login error:",
            err.response?.data || err.message
        );

        throw err;
    }
}

export async function logout() {
    try {
        const response = await api.get("/auth/logout");

        return response.data;
    } catch (err) {
        console.error(
            "Logout error:",
            err.response?.data || err.message
        );

        throw err;
    }
}

export async function getMe() {
    try {
        const response = await api.get("/auth/get-me");

        return response.data;
    } catch (err) {
        console.error(
            "Get user error:",
            err.response?.data || err.message
        );

        throw err;
    }
}

export default api;