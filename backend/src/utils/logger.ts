import pino from "pino";

const isDevelopment = process.env.NODE_ENV === "development";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  redact: {
    paths: [
      "password",
      "confirmPassword",
      "req.headers.authorization",
      "req.headers.cookie",
      "*.password",
      "*.refreshToken",
      "*.twofaSecret",
      "*.twofaCode",
      "*.AuthToken",
      "*.activeToken",
    ],
    censor: "REDACTED",
  },
  transport: isDevelopment
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
        },
      }
    : undefined,
});
