const isBrowser = typeof window !== "undefined" && typeof window.document !== "undefined";
const backendUrl = isBrowser ? import.meta.env.VITE_BACKEND_URL || "http://localhost:5000" : process.env.LOG_API_URL || "http://4.224.186.213/evaluation-service/logs";
const LOG_ENDPOINT = isBrowser ? `${backendUrl}/api/logs` : backendUrl;

const stacks = new Set(["backend", "frontend"]);
const levels = new Set(["debug", "info", "warn", "error", "fatal"]);
const backendPackages = new Set([
  "cache",
  "controller",
  "cron_job",
  "db",
  "domain",
  "handler",
  "repository",
  "route",
  "service"
]);
const frontendPackages = new Set(["api", "component", "hook", "page", "state", "style"]);
const sharedPackages = new Set(["auth", "config", "middleware", "utils"]);
const MAX_MESSAGE_LENGTH = 48;

function assertAllowed(stack, level, pkg, message) {
  if (!stacks.has(stack)) throw new Error(`Invalid stack: ${stack}`);
  if (!levels.has(level)) throw new Error(`Invalid level: ${level}`);
  if (typeof message !== "string" || message.trim().length === 0) {
    throw new Error("Message must be a non-empty string");
  }

  const allowedPackages =
    stack === "backend"
      ? new Set([...backendPackages, ...sharedPackages])
      : new Set([...frontendPackages, ...sharedPackages]);

  if (!allowedPackages.has(pkg)) throw new Error(`Invalid package '${pkg}' for stack '${stack}'`);
}

export async function Log(stack, level, pkg, message, accessToken) {
  assertAllowed(stack, level, pkg, message);
  const normalizedMessage = message.trim().slice(0, MAX_MESSAGE_LENGTH);

  const resolvedAccessToken =
    accessToken || (isBrowser ? import.meta.env.VITE_LOG_ACCESS_TOKEN : process.env.ACCESS_TOKEN);

  if (!resolvedAccessToken) {
    throw new Error("Missing log access token");
  }

  const response = await fetch(LOG_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resolvedAccessToken}`
    },
    body: JSON.stringify({
      stack,
      level,
      package: pkg,
      message: normalizedMessage
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Log API failed (${response.status}): ${text}`);
  }

  return response.json();
}
