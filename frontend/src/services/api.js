import axios from "axios";
console.log("API URL:", import.meta.env.VITE_API_URL);
const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) config.headers.Authorization = `Bearer ${token}`;

    return config;
});

export const registerUser = (data) => API.post("/auth/register", data);

export const loginUser = (data) => API.post("/auth/login", data);

export const syncHandle = (handle) => API.post("/sync", { handle });

export const getDashboard = () => API.get("/dashboard");

export const createConversation = () => API.post("/chat/conversations");

export const getConversations = () => API.get("/chat/conversations");

export const getMessages = (conversationId) => API.get(`/chat/conversations/${conversationId}/messages`);

export const sendChatMessage = (conversationId, message) => API.post(`/chat/conversations/${conversationId}/messages`, { message });

export const deleteConversation = (conversationId) => API.delete(`/chat/conversations/${conversationId}`);
