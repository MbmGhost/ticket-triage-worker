type LogLevel = "debug" | "info" | "warn" | "error";

/**
 * Minimal structured logger. Cloudflare Workers logs are captured via
 * the dashboard/tail, so this just emits JSON lines with a consistent
 * shape rather than pulling in a logging library.
 */
export function log(level: LogLevel, message: string, fields: Record<string, unknown> = {}) {
  const line = JSON.stringify({
    level,
    message,
    time: new Date().toISOString(),
    ...fields,
  });

  switch (level) {
    case "error":
      console.error(line);
      break;
    case "warn":
      console.warn(line);
      break;
    default:
      console.log(line);
  }
}
