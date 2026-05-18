import "dotenv/config";
import cors from "cors";
import express from "express";
import { Log } from "../../logging_middleware/index.js";
import notificationRoutes from "./routes/notifications.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.post("/api/logs", async (req, res) => {
  try {
    const logServiceUrl = process.env.LOG_API_URL || "http://4.224.186.213/evaluation-service/logs";
    const headers = {
      "Content-Type": "application/json"
    };

    if (req.headers.authorization) {
      headers.Authorization = req.headers.authorization;
    }

    const response = await fetch(logServiceUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(req.body)
    });

    const text = await response.text();
    const contentType = response.headers.get("content-type") || "text/plain";

    res.status(response.status).type(contentType).send(text);
  } catch (error) {
    await Log("backend", "error", "handler", `Log proxy failed: ${error.message}`);
    res.status(502).json({ message: "Log proxy failed", error: error.message });
  }
});

app.get("/health", async (_req, res) => {
  await Log("backend", "debug", "route", "Health check requested");
  res.json({ status: "ok" });
});

app.use("/api/notifications", notificationRoutes);

app.use(async (error, _req, res, _next) => {
  await Log("backend", "error", "handler", error.message);
  res.status(500).json({ message: error.message });
});

app.listen(PORT, async () => {
  await Log("backend", "info", "config", `Backend server started on port ${PORT}`);
  console.log(`Backend listening on http://localhost:${PORT}`);
});

