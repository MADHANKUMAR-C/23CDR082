import { Router } from "express";
import { Log } from "../../../logging_middleware/index.js";
import { buildPriorityInbox, fetchNotifications } from "../services/notifications.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const { page, limit, notification_type } = req.query;
    await Log("backend", "info", "route", "GET /api/notifications invoked");
    const data = await fetchNotifications({ page, limit, notification_type });
    res.json(data);
  } catch (error) {
    next(error);
  }
});

router.get("/priority", async (req, res, next) => {
  try {
    const limit = Number(req.query.limit || 10);
    await Log("backend", "info", "route", `GET /api/notifications/priority invoked with limit=${limit}`);
    const data = await fetchNotifications({});
    const notifications = data.notifications || [];
    res.json({ notifications: buildPriorityInbox(notifications, limit) });
  } catch (error) {
    next(error);
  }
});

export default router;

