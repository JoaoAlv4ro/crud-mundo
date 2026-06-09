import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import express from "express";
import { authRouter } from "./routes/auth.js";
import { continentsRouter } from "./routes/continents/index.js";
import { countriesRouter } from "./routes/countries/index.js";
import { citiesRouter } from "./routes/cities/index.js";
import { externalRouter } from "./routes/external/index.js";
import { logger } from "./lib/logger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../..", ".env") });

const app = express();
const port = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());

app.use((req, _res, next) => {
  logger.info({ method: req.method, url: req.url }, "request");
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/continents", continentsRouter);
app.use("/api/countries", countriesRouter);
app.use("/api/cities", citiesRouter);
app.use("/api/external", externalRouter);

app.listen(port, () => {
  logger.info(`Server running on http://localhost:${port}`);
});
