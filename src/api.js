
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

export const getPeople = () => API.get("/people");
export const addPerson = (name) => API.post("/people", { name });
export const deletePerson = (id) => API.delete(`/people/${id}`);

export const getExpenses = () => API.get("/expenses");
export const addExpense = (expense) => API.post("/expenses", expense);
export const updateExpense = (id, expense) =>
  API.put(`/expenses/${id}`, expense);
export const deleteExpense = (id) => API.delete(`/expenses/${id}`);

export default API;
