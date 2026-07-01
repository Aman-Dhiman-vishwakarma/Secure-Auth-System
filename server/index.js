import express from "express";
import dotenv from "dotenv";
import connectToDb from "./config/db.js";
dotenv.config();
import userRoutes from "./routes/userRoutes.js";
import { createClient } from "redis";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization",  "X-CSRF-Token",],
  }),
);
connectToDb();

export const redisClient = createClient({ url: process.env.REDIS_URL });

redisClient
  .connect()
  .then(() => {
    console.log("connected to redis");
  })
  .catch(console.error);

app.get("/", async (req, res) => {
  return res.status(200).json({ message: "started" });
});

app.use("/api/v1/user", userRoutes);

app.listen(process.env.PORT, () => {
  console.log("server is started");
});
