import { backupRouter } from "@routes/backup/index.js";
import { categoriesRouter } from "@routes/categories/index.js";
import { entriesRouter } from "@routes/entries/index.js";
import { plansRouter } from "@routes/plans/index.js";
import { savedRouter } from "@routes/saved/index.js";
import { settingsRouter } from "@routes/settings/index.js";
import { errorHandler } from "@utils/middleware/errorHandler/index.js";
import express from "express";
import helmet from "helmet";

const BACKUP_LIMIT = "20mb";

export const app = express();

app.use(helmet());
// A backup holds years of entries, more than the default 100 kB.
app.use("/api/backup", express.json({ limit: BACKUP_LIMIT }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/backup", backupRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/entries", entriesRouter);
app.use("/api/plans", plansRouter);
app.use("/api/saved", savedRouter);
app.use("/api/settings", settingsRouter);

app.use(errorHandler);
