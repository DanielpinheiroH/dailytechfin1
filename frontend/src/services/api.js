// frontend/src/services/api.js
import axios from "axios";

// Base da API – se mudar porta ou domínio, ajusta aqui
const API_BASE_URL = "http://localhost:4000";

// Export nomeado: { api }
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
  },
});

// --- Helpers simples para token JWT no localStorage ---

const TOKEN_KEY = "dtf_token";

export function setAuthToken(token) {
  if (!token) return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (e) {
    console.warn("[api] Não foi possível salvar token no localStorage:", e);
  }
}

export function clearAuthToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (e) {
    console.warn("[api] Não foi possível remover token do localStorage:", e);
  }
}

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (e) {
    console.warn("[api] Não foi possível ler token do localStorage:", e);
    return null;
  }
}

// Interceptor pra anexar Authorization: Bearer <token> em todas as requisições
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Export default pra quem fizer `import api from "./services/api"`
export default api;
