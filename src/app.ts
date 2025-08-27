import "reflect-metadata"; // Must be first
import express, { Application } from "express";

import partRoutes from "./routes/partRoutes";
import { errorHandler } from "./middlewares/errorHandler";

const app: Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/parts", partRoutes);

app.use(errorHandler);

export default app;
