import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { connectDb } from "./config/db.js";
import { apiRouter } from "./routes/api.js";

dotenv.config();

const app = express();
const port = process.env.PORT ?? 5000;

app.use(cors());
app.use(express.json());
app.use("/api", apiRouter);

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: error.message ?? "Unexpected server error" });
});

await connectDb(process.env.MONGODB_URI);

app.listen(port, () => {
  console.log(`DeliveryDS backend running on http://localhost:${port}`);
});

