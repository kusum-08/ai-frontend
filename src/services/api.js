import axios from "axios";

const API = axios.create({
  baseURL: "https://ai-backend-e82e.onrender.com",
});

// 🔹 Automatically add token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // store token on login
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ================= AUTH =================
export const registerUser = (data) => API.post("/api/auth/register", data);
export const loginUser = (data) => API.post("/api/auth/login", data);

// ================= CHAT =================
export const askQuestion = (question) =>
  API.post("/api/general/ask", { question });
export const getChatHistory = () => API.get("/api/general/history");
export const deleteChat = (id) => API.delete(`/api/general/${id}`);

// ================= PDF =================
export const uploadPdf = (formData) =>
  API.post("/api/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const getPdfHistory = () => API.get("/api/upload/history");
export const deletePdf = (id) => API.delete(`/api/upload/${id}`);

// 🔹 Download PDF summary
export const downloadPdfSummary = (id) =>
  API.get(`/api/upload/${id}/download`, { responseType: "blob" });
