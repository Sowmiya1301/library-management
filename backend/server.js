// loads .env
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import rentalRoutes from "./routes/rentalRoutes.js";

const app = express();

// React call this API
app.use(cors());
// reads JSON from requests
app.use(express.json());
// Register authentication routes
app.use("/api/auth", authRoutes);
// Register book routes
app.use("/api/books", bookRoutes);
// Register cart routes
app.use("/api/cart", cartRoutes);
// Register rental routes
app.use("/api/rentals", rentalRoutes);
app.get("/", (req, res) => {
  res.send("Library API is running");
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
