import { entriesRouter } from "@routes/entries/index.js";
import { settingsRouter } from "@routes/settings/index.js";
import { errorHandler } from "@utils/middleware/errorHandler/index.js";
import express from "express";
import helmet from "helmet";

export const app = express();

app.use(helmet());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/entries", entriesRouter);
app.use("/api/settings", settingsRouter);

app.use(errorHandler);
