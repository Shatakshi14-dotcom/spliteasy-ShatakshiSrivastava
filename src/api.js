
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("spliteasy-token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Automatically log out when token is invalid or expired
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("spliteasy-token");
      localStorage.removeItem("spliteasy-user");

      window.dispatchEvent(new Event("auth-expired"));
    }

    return Promise.reject(error);
  }
);

// Authentication
export const registerUser = (data) =>
  API.post("/auth/register", data);

export const loginUser = (data) =>
  API.post("/auth/login", data);

export const getCurrentUser = () =>
  API.get("/auth/me");

// Groups
export const getGroups = () =>
  API.get("/groups");

export const createGroup = (data) =>
  API.post("/groups", data);

export const deleteGroup = (id) =>
  API.delete(`/groups/${id}`);

// Expenses
export const getExpenses = (groupId) =>
  API.get(`/groups/${groupId}/expenses`);

export const addExpense = (groupId, data) =>
  API.post(`/groups/${groupId}/expenses`, data);

export const updateExpense = (groupId, expenseId, data) =>
  API.put(`/groups/${groupId}/expenses/${expenseId}`, data);

export const deleteExpense = (groupId, expenseId) =>
  API.delete(`/groups/${groupId}/expenses/${expenseId}`);

export default API;
