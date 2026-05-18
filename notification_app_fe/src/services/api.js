import { Log } from "../../../logging_middleware/index.js";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
const FRONTEND_LOG_TOKEN = import.meta.env.VITE_LOG_ACCESS_TOKEN;

export async function getNotifications(params = {}) {
  await Log("frontend", "info", "api", "Fetching all notifications", FRONTEND_LOG_TOKEN);
  const url = new URL(`${BASE_URL}/api/notifications`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, value);
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch notifications");
  return response.json();
}

export async function getPriorityNotifications(limit = 10) {
  await Log("frontend", "info", "api", `Fetching priority notifications with limit=${limit}`, FRONTEND_LOG_TOKEN);
  const response = await fetch(`${BASE_URL}/api/notifications/priority?limit=${limit}`);
  if (!response.ok) throw new Error("Failed to fetch priority notifications");
  return response.json();
}
