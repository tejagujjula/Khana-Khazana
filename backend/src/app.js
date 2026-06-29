import express from "express";
import cors from "cors";
import apiRoutes from "./routes/index.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.type("text/plain").send("Khana Khazana API Running");
});

app.use("/api", apiRoutes);

export default app;
