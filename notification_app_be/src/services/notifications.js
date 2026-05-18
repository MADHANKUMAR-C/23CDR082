import { Log } from "../../../logging_middleware/index.js";
import { rankNotifications } from "./priority.js";

const NOTIFICATION_ENDPOINT =
  process.env.NOTIFICATION_API_URL || "http://4.224.186.213/evaluation-service/notifications";

export async function fetchNotifications({ page, limit, notification_type }) {
  const url = new URL(NOTIFICATION_ENDPOINT);
  if (page) url.searchParams.set("page", page);
  if (limit) url.searchParams.set("limit", limit);
  if (notification_type) url.searchParams.set("notification_type", notification_type);

  await Log("backend", "info", "service", `Fetching notifications from upstream API: ${url.toString()}`);

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.ACCESS_TOKEN}`
    }
  });

  if (!response.ok) {
    await Log("backend", "error", "service", `Upstream notification API failed with status ${response.status}`);
    throw new Error(`Notification API failed with status ${response.status}`);
  }

  return response.json();
}

export function buildPriorityInbox(notifications, limit = 10) {
  return rankNotifications(notifications, limit);
}

