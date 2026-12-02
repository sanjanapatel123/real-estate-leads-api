import express from "express";
import cors from "cors";
import helmet from "helmet";

import { authenticateApiKey } from "./middlewares/auth.middleware.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";

import leadRoutes from "./routes/lead.routes.js";

const app = express();

app.use(helmet());
app.use(cors());

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Public health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Leads API is running",
    timestamp: new Date().toISOString(),
  });
});

// Protect all API endpoints
app.use("/api", authenticateApiKey);
app.use("/api/leads", leadRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
