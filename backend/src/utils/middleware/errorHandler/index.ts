import { UNEXPECTED } from "@utils/consts/errors/index.js";
import type { ErrorRequestHandler } from "express";
import { ZodError, z } from "zod";

// Express 5 forwards rejected async handlers here, so routes just `.parse()`.
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ errors: z.flattenError(error).fieldErrors });
    return;
  }
  console.error(error);
  res.status(500).json({ error: UNEXPECTED });
};
