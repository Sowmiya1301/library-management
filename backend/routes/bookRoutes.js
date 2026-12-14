import express from "express";
import {
  createBook,
  getCover,
  getBooks,
  getBook,
} from "../controllers/bookController.js";
import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();
router.get("/", getBooks);
router.post("/", protect, upload.single("cover"), createBook);
router.get("/:id/cover", getCover);
router.get("/:id", getBook);

export default router;
