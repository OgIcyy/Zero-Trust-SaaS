import "dotenv/config";
import express from "express";
import prisma from "./services/db/prisma.js";

import authRoute from "./routes/AuthRoutes.js";
const app = express();
import pino, { pinoHttp } from "pino-http";
import { logger } from "./utils/logger";

prisma
  .$connect()
  .then(() => {
    console.log("Database connected successfully");
  })
  .catch((error) => {
    console.error("Database connection failed");
    process.exit(1);
  });

// IMPORT MIDDLEWARE
import cors from "cors";
import PinoHttp from "pino-http";

// Enable CORS
app.use(
  cors({
    origin: ["http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "x-device-id"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(pinoHttp({ logger }));

app.disable("x-powered-by");
app.set("trust proxy", 1);

// IMPORT ROUTES
app.use("/v1/auth/", authRoute);

const PORT = parseInt(process.env.PORT || "3000", 10);
app.listen(PORT, () => {
  console.log(
    `Zero trust SASS backend is up and running! on port ${process.env.PORT}`,
  );
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down gracefully...");
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\nShutting down gracefully...");
  await prisma.$disconnect();
  process.exit(0);
});
