const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
const TOKEN_KEY = "habit_garden_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* no body */
  }

  if (!res.ok) {
    const message = data?.error || "Something went wrong. Please try again.";
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  register: (email, password) => request("/auth/register", { method: "POST", body: { email, password }, auth: false }),
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password }, auth: false }),

  getTasks: () => request("/tasks"),
  addTask: (name, icon) => request("/tasks", { method: "POST", body: { name, icon } }),
  updateTask: (id, name, icon) => request(`/tasks/${id}`, { method: "PUT", body: { name, icon } }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),

  getCompletions: (since) => request(`/completions${since ? `?since=${since}` : ""}`),
  toggleCompletion: (taskId, date) => request("/completions/toggle", { method: "POST", body: { taskId, date } }),
};
